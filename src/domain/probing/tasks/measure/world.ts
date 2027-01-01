/** What stands on the bed for a measure: the pieces to touch and what the probe must keep off. */
import type { FixtureKit } from "../../../fixtures/fixture-kit"
import {
  boxCorners,
  fixturePointOnBed,
  isBedKind,
  namedFixtures,
} from "../../../fixtures/definitions"
import {
  fixtureSolids,
  restingOn,
  solidOutline,
} from "../../../fixtures/solids"
import type { FixtureInstance } from "../../../fixtures/definitions"
import { gapBetween } from "../../../geometry/convex"
import type { Vec2 } from "../../../geometry/frame"
import { boundsOf, boxRect, rectCorners } from "../../../geometry/rect"
import type { Rect } from "../../../geometry/rect"
import { plateStockShape } from "../../../plate/bed-conflicts"
import { plateLabel } from "../../../plate/plate"
import { stockStops } from "../../../plate/stock-stops"
import type { Plate } from "../../../plate/plate"
import type { Point3 } from "../../../primitives"
import { toolShape } from "../../../tools/tool-shape"
import type { Tool } from "../../../tools/tool"
import { PLACED_ERROR, SIDES, wallOf } from "./walls"
import type { Cutout, Piece, Side } from "./walls"

/** How far a fixture whose place was confirmed may be from there, mm. */
const FIXTURE_ERROR = 4
/** How much higher than its model a fixture may stand: tightened on a piece, or set askew, mm. */
const HEIGHT_ERROR = 1.5
/** How far a clamp's screw may stand above it, and how wide it is about the clamp's middle, mm. */
const SCREW = { above: 15, half: 5 }
/** Void kept beyond every error, mm: the least accepted, and the most looked for. */
export const ROOMS = [3, 2, 1] as const
/** Edges of a cut-out this close to the stock's leave no wall there, mm. */
const OPEN = 0.5

export type Obstacle = {
  readonly name: string
  /** It is the machine's tool sensor, which no plate mentions. */
  readonly sensor?: true
  readonly outline: readonly Vec2[]
  /** Its highest on the bed, errors included; infinite when unknown. */
  readonly top: number
}

/**
 * Two pieces that are on each other in the project by more than its errors explain: one has a
 * cut-out the project does not know, of which only this is sure, that the other stands in it.
 */
export type Dispute = {
  readonly plates: readonly [string, string]
  readonly names: readonly [string, string]
  /** Where they are both said to be, on the bed. */
  readonly zone: Rect
}

export type World = {
  readonly pieces: readonly Piece[]
  readonly disputes: readonly Dispute[]
  readonly obstacles: readonly Obstacle[]
  /** Where the machine's kit says the probe can go on the bed. */
  readonly area: Rect
  /** The probe's ball radius, mm. */
  readonly ball: number
  /** The widest the probe is, from its axis, below a height above its tip, mm. */
  readonly radiusBelow: (height: number) => number
}

/** What must be settled before anything is measured. */
export type Missing =
  | { readonly code: "no-piece" | "no-probe" | "no-anchors" | "devices-differ" }
  | {
      /** A clamp or a screw whose place only the photo gives. */
      readonly code: "unconfirmed"
      readonly plateId: string
      readonly fixtureId: string
      readonly name: string
      readonly holder: "clamp" | "screw" | "other"
    }
  | {
      /** A clamp with no screw hole of the bed under its slot: it cannot be where the project has it. */
      readonly code: "off-hole"
      readonly plateId: string
      readonly fixtureId: string
      readonly name: string
    }

export function pieceOf(plate: Plate, name: string): Piece | null {
  const { stock, stockAnchor, stockTurn = 0 } = plate.setup
  if (!stock) return null
  const [x, y, rest] = stockAnchor
  const edges = {
    left: x,
    right: x + stock.width,
    front: y,
    back: y + stock.depth,
  }
  const outer = (side: Side) => wallOf(plate.id, null, side, edges[side])
  return {
    plateId: plate.id,
    name,
    outer: {
      left: outer("left"),
      right: outer("right"),
      front: outer("front"),
      back: outer("back"),
    },
    cutouts: (stock.cutouts ?? []).map((cut, index): Cutout => {
      const at = {
        left: x + cut.x,
        right: x + cut.x + cut.width,
        front: y + cut.y,
        back: y + cut.y + cut.depth,
      }
      return Object.fromEntries(
        SIDES.flatMap((side) =>
          Math.abs(at[side] - edges[side]) <= OPEN
            ? []
            : [[side, wallOf(plate.id, index, side, at[side])]]
        )
      )
    }),
    turned: Math.tan((stockTurn * Math.PI) / 180),
    rest,
    thickness: stock.height,
    tops: [],
  }
}

/** The screws the clamps of a plate are tightened with: a strip along the middle of each. */
function clampScrews(plate: Plate, tops: ReadonlyMap<string, number>) {
  return namedFixtures(plate.setup.fixtures).flatMap(
    ({ instance, name }): Obstacle[] => {
      const { kind, model } = instance.definition
      if (!instance.enabled || !model || kind !== "clamp") return []
      const { min, max } = model.bounds
      const [middleX, middleY] = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2]
      const strip =
        max[0] - min[0] >= max[1] - min[1]
          ? {
              min: [min[0], middleY - SCREW.half, min[2]] as const,
              max: [max[0], middleY + SCREW.half, max[2]] as const,
            }
          : {
              min: [middleX - SCREW.half, min[1], min[2]] as const,
              max: [middleX + SCREW.half, max[1], max[2]] as const,
            }
      const corners = boxCorners({ min: [...strip.min], max: [...strip.max] })
      return [
        {
          name,
          outline: [0, 1, 3, 2].map((index): Vec2 => {
            const [x, y] = fixturePointOnBed(instance, corners[index])
            return [x, y]
          }),
          top: (tops.get(name) ?? max[2]) + SCREW.above,
        },
      ]
    }
  )
}

/** How far a slot's middle line may be from its screw's hole beyond the place's error, mm. */
const SLOT_PLAY = 1

/**
 * Whether a clamp can be screwed down where it is: a hole of the bed lies in its slot, which its
 * model gives, or which runs along its middle to half its width from the ends.
 */
function overScrewHole(
  instance: FixtureInstance,
  holes: readonly (readonly [number, number])[]
): boolean {
  const { model } = instance.definition
  if (!model || !holes.length) return true
  const { min, max } = model.bounds
  const ends = (model.mountPoints ?? [])
    .filter(({ id }) => id.startsWith("slot-end"))
    .map(({ position }) => position)
  const [middleX, middleY] = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2]
  const [length, width] = [max[0] - min[0], max[1] - min[1]]
  const half = Math.abs(length - width) / 2
  const along: readonly Point3[] =
    length >= width
      ? [
          [middleX - half, middleY, 0],
          [middleX + half, middleY, 0],
        ]
      : [
          [middleX, middleY - half, 0],
          [middleX, middleY + half, 0],
        ]
  const slot = (ends.length === 2 ? ends : along).map((point): Vec2 => {
    const [x, y] = fixturePointOnBed(instance, point)
    return [x, y]
  })
  return holes.some(
    (hole) => gapBetween([hole], slot) <= FIXTURE_ERROR + SLOT_PLAY
  )
}

function plateObstacles(
  plate: Plate,
  stocks: Parameters<typeof restingOn>[1]
): Obstacle[] {
  const solids = restingOn(fixtureSolids(plate.setup.fixtures), stocks)
  const tops = new Map<string, number>()
  for (const { name, max } of solids)
    tops.set(name, Math.max(tops.get(name) ?? 0, max[2] + HEIGHT_ERROR))
  return [
    ...solids.map((solid) => ({
      name: solid.name,
      outline: solidOutline(solid),
      top: solid.heightUnknown ? Infinity : solid.max[2] + HEIGHT_ERROR,
    })),
    ...clampScrews(plate, tops),
  ]
}

/** The tool sensor, always there, whatever the plates say. */
const sensorObstacle = ({ toolSensor }: FixtureKit): Obstacle[] =>
  toolSensor
    ? [
        {
          name: "Tool sensor",
          sensor: true,
          outline: rectCorners(boxRect(toolSensor)),
          top: toolSensor.max[2],
        },
      ]
    : []

/** The widest the probe is below a height above its tip, from its library outline. */
function probeRadius(probe: Tool): ((height: number) => number) | null {
  const shape = toolShape(probe)
  if (!shape) return null
  const steps = shape.parts
    .flatMap((part) => part.outline)
    .sort((a, b) => b[1] - a[1])
    .map(([, at], index, all) => ({
      at,
      widest: Math.max(...all.slice(index).map(([radius]) => radius)),
    }))
  return (height) =>
    steps.find((step) => step.at <= height)?.widest ?? (probe.diameter ?? 0) / 2
}

/** Where two plates' pieces are on each other by more than the photo's errors explain. */
function disputesOf(plates: readonly Plate[]): Dispute[] {
  const placed = plates.flatMap((plate, index) => {
    const shape = plateStockShape(plate)
    return shape
      ? [
          {
            id: plate.id,
            name: plateLabel(plate, index),
            boxes: shape.parts ?? [shape],
          },
        ]
      : []
  })
  return placed.flatMap((one, index) =>
    placed.slice(index + 1).flatMap((two): Dispute[] => {
      const shared = one.boxes.flatMap((left) =>
        two.boxes.flatMap((right): Vec2[] => {
          const deep = gapBetween(solidOutline(left), solidOutline(right))
          if (deep >= -2 * PLACED_ERROR) return []
          const low = [0, 1].map((axis) =>
            Math.max(left.min[axis], right.min[axis])
          )
          const high = [0, 1].map((axis) =>
            Math.min(left.max[axis], right.max[axis])
          )
          return [
            [low[0], low[1]],
            [high[0], high[1]],
          ]
        })
      )
      const zone = boundsOf(shared)
      return zone
        ? [{ plates: [one.id, two.id], names: [one.name, two.name], zone }]
        : []
    })
  )
}

/** What the photo took a fixture for: only the small things are screws. */
function holderOf(instance: FixtureInstance) {
  if (instance.definition.kind === "clamp") return "clamp"
  return stockStops([instance]).length ? "screw" : "other"
}

/** The plates' pieces and what is around them, or what must be settled first. */
export function worldOf(
  plates: readonly Plate[],
  kit: FixtureKit,
  probe: Tool | undefined
): { ok: true; world: World } | { ok: false; missing: Missing[] } {
  const missing: Missing[] = []
  const holding = plates.filter((plate) => plate.setup.stock)
  if (!holding.length) missing.push({ code: "no-piece" })
  const radiusBelow = probe && probeRadius(probe)
  const ball = probe?.diameter ?? 0
  if (!radiusBelow || !ball) missing.push({ code: "no-probe" })
  if (holding.some((plate) => !plate.setup.anchors?.anchors.length))
    missing.push({ code: "no-anchors" })
  if (new Set(holding.map((plate) => plate.setup.deviceId)).size > 1)
    missing.push({ code: "devices-differ" })
  for (const plate of plates)
    for (const { instance, name } of namedFixtures(plate.setup.fixtures))
      if (
        instance.enabled &&
        instance.fromPhoto &&
        instance.definition.model &&
        !isBedKind(instance.definition.kind)
      )
        missing.push({
          code: "unconfirmed",
          plateId: plate.id,
          fixtureId: instance.id,
          name,
          holder: holderOf(instance),
        })
  const holes = kit.screwHoles(plates.flatMap((plate) => plate.setup.fixtures))
  for (const plate of plates)
    for (const { instance, name } of namedFixtures(plate.setup.fixtures))
      if (
        instance.enabled &&
        instance.definition.kind === "clamp" &&
        !overScrewHole(instance, holes)
      )
        missing.push({
          code: "off-hole",
          plateId: plate.id,
          fixtureId: instance.id,
          name,
        })
  if (missing.length || !radiusBelow) return { ok: false, missing }
  const stocks = plates.flatMap((plate) => {
    const shape = plateStockShape(plate)
    return shape ? (shape.parts ?? [shape]) : []
  })
  const [left, front] = kit.workAreaOrigin
  return {
    ok: true,
    world: {
      pieces: plates.flatMap((plate, index) => {
        const piece = pieceOf(plate, plateLabel(plate, index))
        return piece ? [piece] : []
      }),
      disputes: disputesOf(plates),
      obstacles: [
        ...plates.flatMap((plate) => plateObstacles(plate, stocks)),
        ...sensorObstacle(kit),
      ],
      area: {
        min: [left, front],
        max: [left + kit.workArea[0], front + kit.workArea[1]],
      },
      ball: ball / 2,
      radiusBelow,
    },
  }
}

const boxes = new WeakMap<Obstacle, Rect>()
/** An obstacle's extent on the bed, which rules most of them out at once. */
function extentOf(obstacle: Obstacle): Rect {
  const known = boxes.get(obstacle)
  if (known) return known
  const extent = boundsOf(obstacle.outline) ?? { min: [0, 0], max: [0, 0] }
  boxes.set(obstacle, extent)
  return extent
}

/** Whether the probe, its tip at `z`, keeps `room` off every obstacle along a straight stretch. */
export function clearOfObstacles(
  world: World,
  [from, to = from]: readonly Vec2[],
  z: number,
  room: number
) {
  return world.obstacles.every((obstacle) => {
    const { outline, top } = obstacle
    if (top + ROOMS[2] < z) return true
    const keep = world.radiusBelow(top + ROOMS[2] - z) + FIXTURE_ERROR + room
    const { min, max } = extentOf(obstacle)
    const apart = [0, 1].some(
      (axis) =>
        Math.min(from[axis], to[axis]) - max[axis] >= keep ||
        min[axis] - Math.max(from[axis], to[axis]) >= keep
    )
    return apart || gapBetween([from, to], outline) >= keep
  })
}
