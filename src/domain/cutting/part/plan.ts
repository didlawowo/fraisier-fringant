import type { Vec2 } from "../../geometry/frame"
import { rectCorners } from "../../geometry/rect"
import { COORDINATE_LIMIT, fail, ok } from "../../primitives"
import type { Result } from "../../primitives"
import type { Stock } from "../../stock/stock"
import type { ContourPlan } from "../contour"
import type { contourFrame } from "../contour-frame"
import {
  areaOf,
  common,
  filled,
  grow,
  holesOf,
  joined,
  pieces,
  regionOf,
  ringsOf,
  swept,
  unite,
  wide,
  without,
} from "./region"
import type { Region, Ring } from "./region"
import { cutRing, ringLength } from "./ring"
import type { RingPlan, RingTabs } from "./ring"
import type { PartShape, PartSource } from "./source"

export type PartPlanError =
  | "invalid-dimension"
  | "part-too-tall"
  | "part-too-thin"
  | "tool-too-large"
  | "tab-too-high"
  | "tabs-overlap"
  | "limit-exceeded"

export type PartStep = {
  readonly kind: "hole" | "level" | "outline"
  /** How far below the stock top it cuts, mm. */
  readonly depth: number
  readonly plan: RingPlan
}

export type PartPlan = {
  readonly steps: readonly PartStep[]
  /** Inner corners sharper than the cutter keep its radius: the part differs there. */
  readonly roundedCorners: boolean
}

export type PartSetup = {
  readonly diameter: number
  readonly frame: Pick<ReturnType<typeof contourFrame>, "topZ" | "bottomZ">
  readonly stock: Pick<Stock, "width" | "depth" | "height" | "cutouts">
  /** What other cuts remove from the stock, which then holds no tab. */
  readonly otherCuts?: readonly Region[]
}

/** The part and the stock are one thickness when they differ by less, mm: nothing faces the stock. */
const SAME_THICKNESS = 0.05
/** The cut stays this far inside its groove, so no rounding widens it, mm. */
const INSIDE = 0.005
/** A tab needs stock this wide behind it, all the way to the clamped stock, mm. */
const HOLDING_WIDTH = 2
/** A tour shorter than this turns on the spot, mm. */
const MIN_TOUR = 0.2
const MAX_PASSES = 1_000
const MAX_MOVES = 200_000

/** The tours, in cutting order, that clear one area; every one keeps the metal on its right. */
type Tours = readonly Ring[]

/** How far apart tours run, in cutter radii. The last always covers: nothing is further than it. */
const STEPOVERS = [1.5, 1.2, 0.9] as const

/**
 * Tours that clear `area` with the tool's centre kept in `centres`, from the middle outwards, so
 * that no loose core is ever left standing: what a tour goes round is already gone. None when no
 * spacing of them clears it all.
 */
function clearing(area: Region, centres: Region, radius: number): Tours {
  const reachable = common(area, grow(centres, radius))
  const covers = (rings: readonly Ring[]) =>
    rings.length > 0 && !wide(without(reachable, swept(rings, radius)))
  let tours: Ring[] = []
  for (const stepover of STEPOVERS) {
    tours = []
    for (let inset = 0; ; inset += stepover * radius) {
      const shrunk = inset ? grow(centres, -inset) : centres
      if (!shrunk.length) break
      tours.unshift(
        ...ringsOf(shrunk).filter((ring) => ringLength(ring) > MIN_TOUR)
      )
    }
    if (covers(tours)) break
  }
  if (!covers(tours)) return []
  // Leave out the tours whose work the others do anyway, the outermost first.
  for (let index = tours.length - 1; index >= 0; index--) {
    const others = tours.filter((_, other) => other !== index)
    if (covers(others)) tours = others
  }
  return tours
}

const silhouettes = new WeakMap<PartShape, Region>()

/** The part seen from the cutter, its through-holes as holes. */
function silhouette(shape: PartShape): Region {
  const region =
    silhouettes.get(shape) ??
    joined(...shape.levels.map(({ rings }) => regionOf(rings)))
  silhouettes.set(shape, region)
  return region
}

type PartTours = {
  /** Cut right through: the holes, then waste the outline would set free. */
  readonly holes: readonly Tours[]
  readonly levels: readonly { readonly depth: number; readonly tours: Tours }[]
  readonly outline: Ring
  readonly roundedCorners: boolean
}

function toursOf(
  shape: PartShape,
  diameter: number
): Result<PartTours, PartPlanError> {
  const radius = diameter / 2
  const levels = shape.levels.map(({ depth, rings }) => ({
    depth,
    area: regionOf(rings),
  }))
  const part = silhouette(shape)
  const outside = filled(part)
  if (pieces(outside).length !== 1) return fail("invalid-dimension")
  let roundedCorners = false
  /** Whether the tool gets close enough to all of an area: only a corner may keep its radius. */
  const reaches = (area: Region, centres: Region) => {
    if (!centres.length || wide(without(area, grow(centres, 1.5 * radius))))
      return false
    roundedCorners ||= wide(without(area, grow(centres, radius)), 0.02)
    return true
  }

  const holes: Tours[] = []
  for (const hole of holesOf(part)) {
    const centres = grow(hole, -radius)
    if (!reaches(hole, centres)) return fail("tool-too-large")
    const tours = clearing(hole, centres, radius)
    if (!tours.length) return fail("tool-too-large")
    holes.push(tours)
  }

  const groove = grow(outside, radius - INSIDE)
  const cleared: { depth: number; tours: Tours }[] = []
  for (const [index, { depth, area }] of levels.entries()) {
    // The highest level is the stock's own top.
    if (!index) continue
    const kept = joined(...levels.slice(0, index).map((level) => level.area))
    const free = without(groove, grow(kept, radius))
    if (!reaches(area, free)) return fail("tool-too-large")
    const centres = common(free, grow(area, radius - INSIDE))
    const tours = clearing(area, centres, radius)
    if (!tours.length) return fail("tool-too-large")
    cleared.push({ depth, tours })
  }

  const path = grow(outside, radius)
  // An opening too narrow for the tool closes the path on itself, or leaves its sides standing.
  if (path.length !== 1 || wide(without(grow(path, -1.5 * radius), outside)))
    return fail("tool-too-large")
  roundedCorners ||= wide(without(grow(path, -radius), outside), 0.02)
  // Behind a narrow opening, the outline would cut a core loose: clear it before.
  for (const core of holesOf(grow(outside, diameter - INSIDE))) {
    if (!wide(core)) continue
    const tours = clearing(core, grow(core, radius - INSIDE), radius)
    if (!tours.length) return fail("tool-too-large")
    holes.push(tours)
  }
  return ok({
    holes,
    levels: cleared,
    // Clockwise round the part, as the metal to keep is on the right.
    outline: ringsOf(path)[0].reverse(),
    roundedCorners,
  })
}

const cache = new WeakMap<
  PartShape,
  Map<number, Result<PartTours, PartPlanError>>
>()

/** Where a part lies changes nothing to its tours: they are kept with its shape. */
function cachedTours(shape: PartShape, diameter: number) {
  const kept = cache.get(shape) ?? new Map<number, ReturnType<typeof toursOf>>()
  cache.set(shape, kept)
  const tours = kept.get(diameter) ?? toursOf(shape, diameter)
  kept.set(diameter, tours)
  return tours
}

/** Points from the part's centre, where the part lies in the stock. */
export function placing({
  position: [x, y],
  rotation,
}: Pick<PartSource, "position" | "rotation">) {
  const angle = (rotation * Math.PI) / 180
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  return ([u, v]: Vec2): Vec2 => [x + u * cos - v * sin, y + u * sin + v * cos]
}

/** The part as it lies in the stock, its through-holes as holes. */
export const partRegion = (source: PartSource): Region =>
  regionOf(
    ringsOf(silhouette(source.shape)).map((ring) => ring.map(placing(source)))
  )

/** All a cut takes from the stock around the placed part, and the part with it. */
export const partFootprint = (source: PartSource, diameter: number): Region =>
  grow(filled(partRegion(source)), diameter)

/** The stock left standing around the cuts. */
export function stockLeft(
  stock: PartSetup["stock"],
  cuts: readonly Region[]
): Region {
  const whole = regionOf([
    rectCorners({ min: [0, 0], max: [stock.width, stock.depth] }),
  ])
  const cutouts = (stock.cutouts ?? []).map(({ x, y, width, depth }) =>
    rectCorners({ min: [x, y], max: [x + width, y + depth] })
  )
  return without(whole, unite(regionOf(cutouts), ...cuts))
}

/** The largest piece of stock left, without the necks too thin to hold a tab. */
export function holdingStock(left: Region): Region {
  const solid = pieces(grow(left, -HOLDING_WIDTH / 2))
  const largest = solid.reduce<{ area: number; piece: Region }>(
    (best, piece) => {
      const area = areaOf(piece)
      return area > best.area ? { area, piece } : best
    },
    { area: 0, piece: [] }
  )
  return largest.piece
}

function inside(region: Region, [x, y]: Vec2): boolean {
  let within = false
  for (const path of region)
    for (let index = 0; index < path.length; index++) {
      const a = path[index]
      const b = path[(index + 1) % path.length]
      if (
        a.y > y !== b.y > y &&
        x < a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x)
      )
        within = !within
    }
  return within
}

const positive = (value: number) =>
  Number.isFinite(value) && value > 0 && value <= COORDINATE_LIMIT

function setupError(
  source: PartSource,
  { diameter, frame, stock }: PartSetup
): PartPlanError | null {
  const { tabs, overcut, shape } = source
  if (
    ![
      diameter,
      stock.height,
      source.depthPerPass,
      source.safeHeight,
      source.cutFeed,
      source.plungeFeed,
      frame.topZ - frame.bottomZ,
      ...(tabs.count > 0 ? [tabs.width, tabs.height] : []),
    ].every(positive) ||
    !(overcut >= 0)
  )
    return "invalid-dimension"
  if (shape.height > stock.height + SAME_THICKNESS) return "part-too-tall"
  if (shape.height < stock.height - SAME_THICKNESS) return "part-too-thin"
  if (shape.levels.some(({ depth }) => depth >= shape.height))
    return "invalid-dimension"
  if (tabs.count > 0 && tabs.height > stock.height) return "tab-too-high"
  if ((stock.height + overcut) / source.depthPerPass > MAX_PASSES)
    return "limit-exceeded"
  return null
}

/**
 * How a part is cut out of the stock: its holes right through, its levels from the highest down,
 * then its outline over the tabs that hold it. The tool goes down along each tour, a pass at a
 * time, and crosses from one to the next above the stock. Everything is in the stock's own X and
 * Y, and the work frame's Z.
 */
export function planPart(
  source: PartSource,
  setup: PartSetup
): Result<PartPlan, PartPlanError> {
  const error = setupError(source, setup)
  if (error) return fail(error)
  const { diameter, frame, stock } = setup
  const planned = cachedTours(source.shape, diameter)
  if (!planned.ok) return planned
  const { holes, levels, outline, roundedCorners } = planned.value

  const place = placing(source)
  const { topZ, bottomZ } = frame
  const through = bottomZ - source.overcut
  const steps: PartStep[] = []
  let moves = 0
  const cut = (
    kind: PartStep["kind"],
    ring: Ring,
    floorZ: number,
    tabs: RingTabs | null = null
  ) => {
    const plan = cutRing(
      ring.map(place),
      {
        topZ,
        bottomZ: floorZ,
        safeZ: topZ + source.safeHeight,
        depthPerPass: source.depthPerPass,
        cutFeed: source.cutFeed,
        plungeFeed: source.plungeFeed,
      },
      tabs
    )
    if (!plan) return false
    moves += plan.moves.length
    steps.push({ kind, depth: topZ - floorZ, plan })
    return true
  }
  for (const ring of holes.flat()) {
    cut("hole", ring, through)
    if (moves > MAX_MOVES) return fail("limit-exceeded")
  }
  for (const { depth, tours } of levels)
    for (const ring of tours) {
      cut("level", ring, topZ - depth)
      if (moves > MAX_MOVES) return fail("limit-exceeded")
    }

  let tabs: RingTabs | null = null
  if (source.tabs.count > 0) {
    const stands = holdingStock(
      stockLeft(stock, [
        partFootprint(source, diameter),
        ...(setup.otherCuts ?? []),
      ])
    )
    const away = diameter / 2 + HOLDING_WIDTH / 2 + 0.05
    tabs = {
      count: source.tabs.count,
      // The tool is as wide as it is: it must rise that much further apart.
      width: source.tabs.width + diameter,
      topZ: bottomZ + source.tabs.height,
      holds: ([x, y], [dx, dy]) =>
        inside(stands, [x + dx * away, y + dy * away]),
    }
  }
  if (!cut("outline", outline, through, tabs)) return fail("tabs-overlap")
  if (moves > MAX_MOVES) return fail("limit-exceeded")
  return ok({ steps, roundedCorners })
}

/**
 * Each step brought down to its last lap: the tool, as wide above, sweeps there all it does on
 * the laps before. What the whole cut comes close to, this does too, checked many times faster.
 */
export const lowestLaps = ({ steps, ...plan }: PartPlan): PartPlan => ({
  ...plan,
  steps: steps.map((step) => {
    const { start, moves, lastLap } = step.plan
    const last = moves.slice(lastLap)
    const down = {
      kind: "line" as const,
      from: start,
      to: last[0].from,
      feed: 1,
    }
    return {
      ...step,
      plan: { ...step.plan, moves: [down, ...last], lastLap: 1 },
    }
  }),
})

/** All the steps as one cut, the tool crossing from each to the next at its safe height. */
export function wholeCut({ steps }: PartPlan): ContourPlan {
  const outline = steps[steps.length - 1].plan
  return {
    ...outline,
    start: steps[0].plan.start,
    moves: steps.flatMap(({ plan }, index) => {
      const previous = steps.at(index - 1)?.plan.moves.at(-1)
      return index && previous
        ? [
            { kind: "rapid" as const, from: previous.to, to: plan.start },
            ...plan.moves,
          ]
        : plan.moves
    }),
  }
}
