import type { FixtureKit } from "../../fixtures/fixture-kit"
import { solidOutline } from "../../fixtures/solids"
import type { Vec2, XYZ } from "../../geometry/frame"
import { boundsOf, rectCorners } from "../../geometry/rect"
import type { Operation } from "../../operations/operation"
import type { Plate } from "../../plate/plate"
import { isProbe } from "../../tools/tool"
import type { Tool } from "../../tools/tool"
import { checkContour } from "../clearance"
import type {
  ClearanceCode,
  ClearanceProblem,
  ContourClearanceInput,
} from "../clearance"
import { contourFrame } from "../contour-frame"
import { contourArea, contourObstacles } from "../contour-obstacles"
import { boundTool, holderGeometry } from "../contour-tool"
import type { ContourSource } from "../source"
import {
  holdingStock,
  lowestLaps,
  partFootprint,
  partRegion,
  planPart,
  stockLeft,
  wholeCut,
} from "./plan"
import type { PartPlan, PartSetup } from "./plan"
import {
  areaOf,
  common,
  filled,
  grow,
  pieces,
  regionOf,
  ringsOf,
  wide,
} from "./region"
import type { Region } from "./region"
import type { PartSource } from "./source"

export type PartProblem = Omit<ClearanceProblem, "code"> & {
  readonly code: ClearanceCode | "loose-stock" | "tabs-not-held"
}

export type PartSpot = {
  readonly position: [number, number]
  readonly rotation: number
}

type Placed = {
  readonly setup: PartSetup
  readonly frame: ReturnType<typeof contourFrame>
  readonly tool: Tool
  readonly problems: readonly PartProblem[]
}

type OtherCut = {
  readonly name: string
  /** What it keeps, or the hole it opens. */
  readonly metal: Region
  /** How wide it cuts around that. */
  readonly width: number
  /** What it is to stay clear of besides, where it asks for more than the part. */
  readonly margin?: number
}

/** The part's outline and its through-holes where it lies, in the stock's own X and Y. */
export const partOutline = (source: PartSource): Vec2[][] =>
  ringsOf(partRegion(source))

/** The plate's operation that cuts this part: the one with this very source. */
const operationOf = (source: PartSource, plate: Plate) =>
  plate.operations.find((item) => item.source === source)

/** The tool that cuts a part: its operation's, or else the plate's own of that number. */
export function partTool(
  source: PartSource,
  plate: Plate,
  tools: readonly Tool[],
  operation = operationOf(source, plate)
): (Tool & { diameter: number }) | null {
  const entry = plate.tools.find((item) => item.number === source.tool)
  const tool = operation
    ? boundTool(operation, source.tool, plate, tools)
    : tools.find((item) => item.id === entry?.toolId)
  if (!tool || isProbe(tool) || !tool.diameter || !(tool.diameter > 0))
    return null
  return { ...tool, diameter: tool.diameter }
}

/** The plate's other active cuts, whose tool counts as wide as this one when it has none yet. */
function otherCuts(
  own: Operation | undefined,
  plate: Plate,
  tools: readonly Tool[],
  diameter: number
): OtherCut[] {
  return plate.operations.flatMap((operation): OtherCut[] => {
    const other = operation.source
    if (operation.suppressed || operation === own) return []
    if (other.kind !== "contour" && other.kind !== "part") return []
    const { name } = operation
    const width =
      boundTool(operation, other.tool, plate, tools)?.diameter ?? diameter
    const { margin } = other
    if (other.kind === "part")
      return [{ name, metal: filled(partRegion(other)), width, margin }]
    const metal = regionOf([contourArea(other.shape, 0)])
    return [{ name, metal, width: other.keep === "inside" ? width : 0, margin }]
  })
}

/** Where a part and the plate's other cuts meet: neither may bite what the other keeps. */
function touching(
  source: PartSource,
  others: readonly OtherCut[],
  diameter: number,
  topZ: number
): PartProblem[] {
  const part = filled(partRegion(source))
  return others.flatMap(({ name, metal, width, margin = 0 }): PartProblem[] => {
    const clear = Math.max(source.margin, margin)
    const around = grow(part, Math.max(diameter, width) + clear)
    const shared = common(around, metal)
    if (!wide(shared)) return []
    const { x, y } = shared[0][0]
    const at: XYZ<"work"> = [x, y, topZ]
    return [{ code: "touches-other-cut", severity: "error", name, at }]
  })
}

/** The plate's parts a contour comes too close to, as each part's own check sees it. */
export function meetsParts(
  { shape, keep, margin }: Pick<ContourSource, "shape" | "keep" | "margin">,
  diameter: number,
  plate: Plate,
  tools: readonly Tool[],
  at: XYZ<"work">
): ClearanceProblem[] {
  const contour: OtherCut = {
    name: "",
    metal: regionOf([contourArea(shape, 0)]),
    width: keep === "inside" ? diameter : 0,
    margin,
  }
  return plate.operations.flatMap((operation): ClearanceProblem[] => {
    const { name, source, suppressed } = operation
    if (suppressed || source.kind !== "part") return []
    const width =
      boundTool(operation, source.tool, plate, tools)?.diameter ?? diameter
    if (!touching(source, [contour], width, at[2]).length) return []
    return [{ code: "touches-other-cut", severity: "error", name, at }]
  })
}

/**
 * What planning a part takes from its plate; null without stock or a cutting tool. `operation`
 * tells it from another with the same source.
 */
export function partOnPlate(
  source: PartSource,
  plate: Plate,
  tools: readonly Tool[],
  operation = operationOf(source, plate)
): Placed | null {
  const { stock } = plate.setup
  const tool = partTool(source, plate, tools, operation)
  if (!stock || !tool) return null
  const { diameter } = tool
  const frame = contourFrame({ ...plate.setup, stock })
  const others = otherCuts(operation, plate, tools, diameter)
  return {
    tool,
    frame,
    setup: {
      diameter,
      frame,
      stock,
      otherCuts: others.map(({ metal, width }) =>
        width ? grow(metal, width) : metal
      ),
    },
    problems: touching(source, others, diameter, frame.topZ),
  }
}

type Surroundings = Pick<ContourClearanceInput, "obstacles" | "clampContacts">

/** Whether a clamp holds the stock around the part, and what the cuts would set free. */
function holding(
  source: PartSource,
  { stock, diameter, otherCuts: others = [] }: PartSetup,
  contacts: Surroundings["clampContacts"],
  at: XYZ<"work">
): PartProblem[] {
  const footprint = partFootprint(source, diameter)
  const left = stockLeft(stock, [footprint, ...others])
  const clamped = contacts
    .map(({ outline }) => {
      const contact = regionOf([outline])
      return areaOf(contact) < 0
        ? contact.map((ring) => ring.reverse())
        : contact
    })
    // A contact over a hole made before is not known to hold.
    .filter((contact) => !overCutout(contact, stock))
  const holds = (region: Region) =>
    clamped.some((contact) => wide(common(contact, region)))
  const problems: PartProblem[] = []
  const main = holdingStock(left)
  if (!holds(grow(main, 1)))
    problems.push({ code: "stock-not-held", severity: "error", at })
  const cut = grow(footprint, 0.05)
  const loose = pieces(left).find(
    (piece) =>
      wide(piece, 0.25) &&
      !wide(common(piece, main)) &&
      wide(common(piece, cut)) &&
      !holds(piece)
  )
  if (loose) {
    const { x, y } = loose[0][0]
    problems.push({ code: "loose-stock", severity: "error", at: [x, y, at[2]] })
  }
  if (source.tabs.count === 0)
    problems.push({ code: "loose-part", severity: "warning", at })
  return problems
}

const overCutout = (contact: Region, stock: PartSetup["stock"]) =>
  (stock.cutouts ?? []).some(({ x, y, width, depth }) =>
    wide(
      common(
        contact,
        regionOf([rectCorners({ min: [x, y], max: [x + width, y + depth] })])
      )
    )
  )

/** What a planned part comes too close to, as a contour's check sees it, and what holds it. */
export function partClearance(
  source: PartSource,
  plan: PartPlan,
  { setup, frame, tool }: Placed,
  { obstacles, clampContacts }: Surroundings
): PartProblem[] {
  const { diameter, stock } = setup
  const holder = holderGeometry(tool, diameter)
  const bounds = boundsOf(partOutline(source).flat())!
  // No part of the tool, wherever it goes, comes further out of the part than this.
  const reach =
    Math.max(diameter, (diameter + holder.holderDiameter) / 2) +
    source.margin +
    1
  const near = obstacles.filter((solid) => {
    const extent = boundsOf(solidOutline(solid))!
    return [0, 1].every(
      (axis) =>
        extent.min[axis] <= bounds.max[axis] + reach &&
        extent.max[axis] >= bounds.min[axis] - reach
    )
  })
  const cut = wholeCut(plan)
  const [left, front] = bounds.min
  const [right, back] = bounds.max
  const problems = checkContour({
    plan: cut,
    shape: { kind: "rectangle", min: [left, front], max: [right, back] },
    keep: "inside",
    tool: {
      diameter,
      stickout: holder.stickout,
      holderDiameter: holder.holderDiameter,
    },
    stock: {
      outline: rectCorners({ min: [0, 0], max: [stock.width, stock.depth] }),
      bottomZ: frame.bottomZ,
      topZ: frame.topZ,
      cutouts: (stock.cutouts ?? []).map(({ x, y, width, depth }) =>
        rectCorners({ min: [x, y], max: [x + width, y + depth] })
      ),
    },
    obstacles: near,
    clampContacts,
    otherCuts: [],
    margin: source.margin,
  })
  return [
    // Its box says too little of what holds a part and the stock around it.
    ...problems.filter(
      ({ code }) => code !== "stock-not-held" && code !== "loose-part"
    ),
    ...holding(source, setup, clampContacts, cut.start),
  ]
}

/** A part planned where it lies, and what is wrong with its place, checked on `swept` of it. */
export function reviewPart(
  source: PartSource,
  placed: Placed,
  surroundings: Surroundings,
  swept: (plan: PartPlan) => PartPlan = (plan) => plan
): {
  readonly planned: ReturnType<typeof planPart>
  readonly problems: readonly PartProblem[]
} {
  const planned = planPart(source, placed.setup)
  if (planned.ok)
    return {
      planned,
      problems: [
        ...placed.problems,
        ...partClearance(source, swept(planned.value), placed, surroundings),
      ],
    }
  if (planned.error !== "tabs-overlap")
    return { planned, problems: placed.problems }
  // Tabs that do not fit there must not hide why: check the place without them.
  const loose = { ...source, tabs: { ...source.tabs, count: 0 } }
  const bare = planPart(loose, placed.setup)
  if (!bare.ok) return { planned, problems: placed.problems }
  const { start } = bare.value.steps[0].plan
  return {
    planned,
    problems: [
      ...placed.problems,
      ...partClearance(loose, swept(bare.value), placed, surroundings).filter(
        ({ code }) => code !== "loose-part"
      ),
      { code: "tabs-not-held", severity: "error", at: start },
    ],
  }
}

/**
 * What keeps a part from being cut where it lies: the stock's edges and cutouts, the fixtures,
 * the plate's other cuts, and what holds it. The plate's operation with this very source is the
 * part itself. Empty while it cannot be planned for a reason its place does not change, which
 * `planPart` gives.
 */
export function partProblems(
  source: PartSource,
  plate: Plate,
  kit: FixtureKit,
  tools: readonly Tool[]
): readonly PartProblem[] {
  const placed = partOnPlate(source, plate, tools)
  if (!placed) return []
  const surroundings = contourObstacles(plate, kit, placed.frame)
  return reviewPart(source, placed, surroundings, lowestLaps).problems
}

/** How finely free places are searched, mm. */
const SEARCH_STEP = 1
const MAX_SPOTS = 100
/** Stock left between two parts, so that each keeps tabs on every side, mm. */
const BETWEEN = 2.1

/** Where the part's own metal may lie: clear of all it must stay away from, by its cut's width. */
function freeForPart(
  source: PartSource,
  plate: Plate,
  kit: FixtureKit,
  tools: readonly Tool[],
  { setup, frame, tool }: Placed
): Region {
  const { diameter, stock } = setup
  const { stickout, holderDiameter } = holderGeometry(tool, diameter)
  const lowest = frame.bottomZ - source.overcut
  const { obstacles } = contourObstacles(plate, kit, frame)
  const taken = obstacles.map((solid) => {
    const underHolder =
      solid.heightUnknown || solid.max[2] >= lowest + stickout - source.margin
    const room = Math.max(
      diameter,
      underHolder ? (diameter + holderDiameter) / 2 : 0
    )
    const outline = regionOf([solidOutline(solid)])
    return grow(
      areaOf(outline) < 0 ? outline.map((ring) => ring.reverse()) : outline,
      room + source.margin + 0.05
    )
  })
  for (const { metal, width } of otherCuts(undefined, plate, tools, diameter))
    taken.push(grow(metal, width + diameter + BETWEEN))
  for (const { x, y, width, depth } of stock.cutouts ?? [])
    taken.push(
      grow(
        regionOf([rectCorners({ min: [x, y], max: [x + width, y + depth] })]),
        diameter + 0.05
      )
    )
  return stockLeft(
    {
      ...stock,
      cutouts: undefined,
    },
    [...taken, ...stockEdges(stock, diameter + 0.05)]
  )
}

/** The band along the stock's edges where a cut around a part would leave it. */
const stockEdges = (
  { width, depth }: PartSetup["stock"],
  band: number
): Region[] =>
  [
    { min: [0, 0], max: [width, band] },
    { min: [0, depth - band], max: [width, depth] },
    { min: [0, 0], max: [band, depth] },
    { min: [width - band, 0], max: [width, depth] },
  ].map((rect) => regionOf([rectCorners(rect)]))

type Offset = readonly [number, number]

/** A part's shape as the points to test: along its edge, and across it for what lies within. */
function samples(part: Region): Offset[] {
  const points: Offset[] = []
  for (const path of part)
    path.forEach((a, index) => {
      const b = path[(index + 1) % path.length]
      const count = Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / SEARCH_STEP)
      for (let step = 0; step < count; step++)
        points.push([
          a.x + ((b.x - a.x) * step) / count,
          a.y + ((b.y - a.y) * step) / count,
        ])
    })
  const { min, max } = boundsOf(points)!
  for (let y = min[1] + SEARCH_STEP; y < max[1]; y += SEARCH_STEP)
    for (const [from, to] of crossings(part, y))
      for (let x = from; x < to; x += SEARCH_STEP) points.push([x, y])
  return points
}

/** Where a level line runs inside a region. */
function crossings(region: Region, y: number): Offset[] {
  const at = region
    .flatMap((path) =>
      path.flatMap((a, index) => {
        const b = path[(index + 1) % path.length]
        return a.y > y === b.y > y
          ? []
          : [a.x + ((y - a.y) / (b.y - a.y)) * (b.x - a.x)]
      })
    )
    .sort((a, b) => a - b)
  return at.flatMap((x, index): Offset[] =>
    index % 2 ? [] : [[x, at[index + 1]]]
  )
}

/** The free area as a grid of cells, each free only when all of it is. */
function gridOf(
  free: Region,
  { width, depth }: PartSetup["stock"]
): (x: number, y: number) => boolean {
  const cell = SEARCH_STEP / 2
  const solid = grow(free, -cell * Math.SQRT1_2)
  const columns = Math.ceil(width / cell)
  const rows = Math.ceil(depth / cell)
  const cells = new Uint8Array(columns * rows)
  for (let row = 0; row < rows; row++)
    for (const [from, to] of crossings(solid, (row + 0.5) * cell)) {
      const last = Math.min(columns - 1, Math.floor(to / cell - 0.5))
      for (
        let column = Math.max(0, Math.ceil(from / cell - 0.5));
        column <= last;
        column++
      )
        cells[row * columns + column] = 1
    }
  return (x, y) => {
    const column = Math.floor(x / cell)
    const row = Math.floor(y / cell)
    return (
      column >= 0 &&
      row >= 0 &&
      column < columns &&
      row < rows &&
      cells[row * columns + column] === 1
    )
  }
}

/**
 * Where more copies of a part still fit in the stock, all of them together: clear of the
 * fixtures, the plate's cuts, this part included, and each other, with stock between them for
 * their tabs. Each place passes the part's own check. The search is a simple one: it can miss a
 * tighter arrangement, never offer a place that does not fit.
 */
export function partSpots(
  source: PartSource,
  plate: Plate,
  kit: FixtureKit,
  tools: readonly Tool[]
): PartSpot[] {
  const placed = partOnPlate(source, plate, tools)
  const { stock } = plate.setup
  if (!placed || !stock) return []
  const operation = plate.operations.find((item) => item.source === source)
  const turns = [source.rotation, source.rotation + 90].map(
    (turn) => ((turn % 360) + 360) % 360
  )
  const { diameter } = placed.setup
  let best: PartSpot[] = []
  // Each order fills the stock from another side, or prefers the other turn.
  for (const [rotations, along] of [
    [turns, 0],
    [turns, 1],
    [[...turns].reverse(), 0],
    [[...turns].reverse(), 1],
  ] as const) {
    const found: PartSpot[] = []
    let around = plate
    const copy = (spot: PartSpot) => ({ ...source, ...spot })
    let free = freeForPart(source, plate, kit, tools, placed)
    for (const rotation of rotations) {
      const part = filled(partRegion({ ...source, position: [0, 0], rotation }))
      const points = samples(part)
      const { min, max } = boundsOf(points)!
      const start = [diameter - min[0], diameter - min[1]]
      const end = [
        stock.width - diameter - max[0],
        stock.depth - diameter - max[1],
      ]
      let isFree = gridOf(free, stock)
      const across = 1 - along
      for (let u = start[along]; u <= end[along]; u += SEARCH_STEP)
        for (let v = start[across]; v <= end[across]; v += SEARCH_STEP) {
          const [x, y] = along ? [v, u] : [u, v]
          if (!points.every(([dx, dy]) => isFree(x + dx, y + dy))) continue
          const position: [number, number] = [
            Number(x.toFixed(3)),
            Number(y.toFixed(3)),
          ]
          const spot = { position, rotation }
          const next = copy(spot)
          const candidate = {
            ...around,
            operations: [
              ...around.operations,
              {
                id: `spot-${found.length}`,
                name: source.model.name || "Part",
                revision: 0,
                stopBefore: false,
                tools: operation?.tools ?? [
                  { local: source.tool, plate: source.tool },
                ],
                source: next,
              },
            ],
          }
          if (!fits(next, candidate, kit, tools)) continue
          found.push(spot)
          around = candidate
          if (found.length >= MAX_SPOTS) return found
          free = stockLeft(stock, [
            grow(filled(partRegion(next)), 2 * diameter + BETWEEN),
            stockLeft(stock, [free]),
          ])
          isFree = gridOf(free, stock)
        }
    }
    if (found.length > best.length) best = found
  }
  return best
}

/** Whether every part of the plate can still be cut with this one added. */
function fits(
  added: PartSource,
  plate: Plate,
  kit: FixtureKit,
  tools: readonly Tool[]
): boolean {
  const placed = partOnPlate(added, plate, tools)
  if (!placed || !planPart(added, placed.setup).ok) return false
  if (
    partProblems(added, plate, kit, tools).some(
      ({ severity }) => severity === "error"
    )
  )
    return false
  return plate.operations.every(({ source, suppressed }) => {
    if (suppressed || source === added || source.kind !== "part") return true
    const other = partOnPlate(source, plate, tools)
    return !other || planPart(source, other.setup).ok
  })
}
