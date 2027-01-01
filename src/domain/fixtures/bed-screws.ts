import type { Vec2 } from "@/domain/geometry/frame"
import { convexHull, gapBetween } from "@/domain/geometry/convex"
import { boxRect, rectCorners } from "@/domain/geometry/rect"
import { newId, toMicrometre } from "@/domain/primitives"
import { plateStockShape } from "@/domain/plate/bed-conflicts"
import type { Plate } from "@/domain/plate/plate"
import type { StockCutout } from "@/domain/stock/stock"
import type { BedHole } from "./bed-heads"
import { OBSTACLE_HEIGHT } from "./bed-obstacles"
import type { BedObstacle, TurnedArea } from "./bed-obstacles"
import { clampSlot } from "./clamp-slide"
import { boxModel, fixtureInstance, isMatteKind } from "./definitions"
import type { FixtureInstance } from "./definitions"
import type { FixtureKit } from "./fixture-kit"
import { fixtureSolids, solidOutline } from "./solids"

/** The radius of the shank of a screw in a bed hole. */
export const SCREW_SHANK_RADIUS = 2.5

/** How far a hole stays from the machine's tool sensor to take a screw. */
export const TOOL_SENSOR_CLEARANCE = 10

/** The side of the box a screw is drawn and avoided as: its head, with some room. */
const SCREW_HEAD = 10

/** The widest a photo from above shows a screw's head, in mm: with its washer, or its side. */
const SEEN_HEAD = 14

const between = ([x, y]: readonly number[], to: readonly number[]) =>
  Math.hypot(x - to[0], y - to[1])

type ScrewPlate = Pick<Plate, "id" | "name"> & {
  readonly setup: Pick<
    Plate["setup"],
    "stock" | "stockAnchor" | "stockTurn" | "fixtures"
  >
}

type ScrewKit = Pick<FixtureKit, "screwHoles" | "toolSensor">

/**
 * The bed's holes a screw can go in with these plates on it, one of each, but for those by the
 * tool sensor.
 */
export function bedScrewHoles(
  kit: ScrewKit,
  plates: readonly ScrewPlate[]
): Vec2[] {
  const sensor = kit.toolSensor && rectCorners(boxRect(kit.toolSensor))
  const holes = new Map<string, Vec2>()
  for (const [x, y] of kit.screwHoles(
    plates.flatMap((plate) => plate.setup.fixtures)
  )) {
    const hole: Vec2 = [x, y]
    if (sensor && gapBetween([hole], sensor) < TOOL_SENSOR_CLEARANCE) continue
    holes.set(hole.map(toMicrometre).join(), hole)
  }
  return [...holes.values()]
}

/**
 * The holes that can still take a screw: no stock or fixture over them, and no clamp's slot, which
 * its own screw is in. `moving` is a clamp being moved, which takes no hole itself.
 */
export function freeScrewHoles(
  kit: ScrewKit,
  plates: readonly ScrewPlate[],
  moving?: string
): Vec2[] {
  const fixtures = plates
    .flatMap((plate) => plate.setup.fixtures)
    .filter(
      ({ id, enabled, definition }) =>
        enabled && id !== moving && !isMatteKind(definition.kind)
    )
  const covers = [
    ...plates.flatMap((plate) => {
      const shape = plateStockShape(plate)
      return shape ? (shape.parts ?? [shape]) : []
    }),
    ...fixtureSolids(fixtures),
  ].map(solidOutline)
  const slots = fixtures.flatMap((fixture) => {
    const slot = clampSlot(fixture)
    return slot ? [slot] : []
  })
  return bedScrewHoles(kit, plates).filter((hole) =>
    [...covers, ...slots].every(
      (outline) => gapBetween([hole], outline) > SCREW_SHANK_RADIUS
    )
  )
}

/** The rectangle a screw's head takes on the bed. */
export const headArea = (hole: Vec2): TurnedArea => ({
  centre: hole,
  length: SCREW_HEAD,
  width: SCREW_HEAD,
  angle: 0,
})

/** Whether a hole is under one of the fixtures, or is that of the screw in a clamp's slot. */
function heldBy(fixtures: readonly FixtureInstance[]) {
  const over = [
    ...fixtureSolids(fixtures).map(solidOutline),
    ...fixtures.flatMap((fixture) => {
      const slot = clampSlot(fixture)
      return slot ? [slot] : []
    }),
  ]
  return (hole: Vec2) =>
    over.some((outline) => gapBetween([hole], outline) <= SCREW_SHANK_RADIUS)
}

/** How far inside a piece's place on the photo a hole can be and still be beside it, in mm. */
const PIECE_ERROR = 3

/** A piece of stock seen on the bed, as `bedPieces` tells it. */
type SeenPiece = {
  readonly corner: readonly [number, number]
  readonly width: number
  readonly depth: number
  /** Whether the photos end on it. */
  readonly cropped?: boolean
  readonly cutouts: readonly { readonly cutout: StockCutout }[]
}

/** Whether a piece lies over a hole for sure, whatever the photo's error on its sides. */
function liesOver({ corner, width, depth, cutouts }: SeenPiece, hole: Vec2) {
  const [x, y] = [hole[0] - corner[0], hole[1] - corner[1]]
  const inside = Math.min(x, y, width - x, depth - y)
  return (
    inside > PIECE_ERROR &&
    !cutouts.some(
      ({ cutout }) =>
        x > cutout.x - PIECE_ERROR &&
        y > cutout.y - PIECE_ERROR &&
        x < cutout.x + cutout.width + PIECE_ERROR &&
        y < cutout.y + cutout.depth + PIECE_ERROR
    )
  )
}

/**
 * Whether a hole may hold a screw: one the photos do not show counts, as the probe would take a
 * screw left out for the side of the piece it holds.
 */
export const mayHoldScrew = ({ head, hidden }: BedHole) => head || hidden

/** How far from a piece, in mm, the probe looking for its sides could meet a screw: its head, and the photo's error. */
const NEAR_PIECE = 20
/** The same off the straight ways from a piece to another, which the probe only passes along. */
const NEAR_WAY = 10

/**
 * Whether a hole that may hold a screw is where the probe goes, so that its screw counts until the
 * user says the hole is empty: near a piece, or between two. Any other is only proposed: a screw
 * is on the bed to stop a piece, and what looks like one far from them all is mostly an empty hole.
 * A piece the photos end on may go on where they show nothing: a hidden hole in line with it counts.
 */
export function countsAsScrew(hole: BedHole, pieces: readonly SeenPiece[]) {
  if (!mayHoldScrew(hole)) return false
  const outlines = pieces.map(({ corner: [x, y], width, depth }): Vec2[] => [
    [x, y],
    [x + width, y],
    [x + width, y + depth],
    [x, y + depth],
  ])
  const near = (outline: readonly Vec2[], room: number) =>
    gapBetween([hole.at], outline) <= room
  if (outlines.some((outline) => near(outline, NEAR_PIECE))) return true
  const [x, y] = hole.at
  const inLine = ({ corner, width, depth }: SeenPiece) =>
    (x > corner[0] - NEAR_PIECE && x < corner[0] + width + NEAR_PIECE) ||
    (y > corner[1] - NEAR_PIECE && y < corner[1] + depth + NEAR_PIECE)
  if (hole.hidden && pieces.some((piece) => piece.cropped && inLine(piece)))
    return true
  return outlines.length > 1 && near(convexHull(outlines.flat()), NEAR_WAY)
}

/**
 * The bed's holes a screw can stand in beside the pieces and clamps: neither under one of the
 * pieces nor that of a clamp's own screw. With `placed`, where those pieces' stock goes, a hole is
 * under one only if it is so both ways: a screw seen beside a piece stays whatever size is typed.
 */
export function openHoles(
  holes: readonly BedHole[],
  pieces: readonly SeenPiece[],
  clamps: readonly FixtureInstance[],
  placed: readonly SeenPiece[] = pieces
): BedHole[] {
  const isHeld = heldBy(clamps)
  return holes.filter(
    ({ at }) =>
      !isHeld(at) &&
      ![pieces, placed].every((each) =>
        each.some((piece) => liesOver(piece, at))
      )
  )
}

/**
 * The holes to look for a screw in on a photo taken by hand: neither a fixture's nor surely under
 * stock. `freeScrewHoles` is stricter: a screw set against a piece leaves its hole no room there,
 * and is the one a probe would meet.
 */
export function holesToSearch(
  kit: ScrewKit,
  plates: readonly ScrewPlate[]
): Vec2[] {
  const stocks = plates.flatMap((plate) => {
    const shape = plateStockShape(plate)
    return shape ? (shape.parts ?? [shape]).map(solidOutline) : []
  })
  const isHeld = heldBy(
    plates
      .flatMap((plate) => plate.setup.fixtures)
      .filter(
        ({ enabled, definition }) => enabled && !isMatteKind(definition.kind)
      )
  )
  return bedScrewHoles(kit, plates).filter(
    (hole) =>
      !isHeld(hole) &&
      stocks.every((outline) => gapBetween([hole], outline) >= -PIECE_ERROR)
  )
}

/** Whether a screw, or something nobody identified, is in use on a hole already. */
export const hasScrewAt = (
  fixtures: readonly FixtureInstance[],
  hole: readonly number[]
) =>
  fixtures.some(
    ({ enabled, definition, position }) =>
      enabled &&
      definition.kind === "other" &&
      between(position, hole) < SCREW_HEAD / 2
  )

/** A screw the photo shows in a hole: exactly on it, but nobody has checked it is there. */
export const photoScrew = (hole: Vec2, name: string): FixtureInstance => ({
  ...screwFixture(hole, name),
  fromPhoto: true,
})

/**
 * The heads a photo taken by hand shows and the holes it does not show whole, as obstacles of the
 * screws' own holes. A head is also found as something unidentified: the nearest one centred on
 * it and no wider than it is left out. Anything else by a screw stays, even found twice.
 */
export function screwObstacles(
  holes: readonly BedHole[],
  obstacles: readonly BedObstacle[]
): BedObstacle[] {
  const others = new Set(obstacles)
  const screws = holes
    .filter(({ head, hidden }) => head || hidden)
    .map(({ at, head }): BedObstacle => {
      const area = headArea(at)
      const surface = SCREW_HEAD * SCREW_HEAD
      const screw = { area, stand: area, surface, hole: at }
      if (!head) return { ...screw, confidence: 0, hidden: true }
      const [same] = [...others]
        .filter(
          ({ area: { centre, length, width } }) =>
            Math.max(length, width) <= SEEN_HEAD &&
            between(centre, at) <= SCREW_HEAD / 2
        )
        .sort((a, b) => between(a.area.centre, at) - between(b.area.centre, at))
      others.delete(same)
      return { ...screw, confidence: 1 }
    })
  return [...others, ...screws]
}

/**
 * Whether a fixture is a screw in a hole (`screwFixture`), not something small a photo shows that
 * nobody identified (`obstacleFixture`): a screw's box is always the same, square to the bed.
 */
export function isScrew({ definition }: FixtureInstance) {
  const { model, kind, defaultRotation } = definition
  if (kind !== "other" || model?.source.kind !== "box") return false
  const { min, max } = model.bounds
  return (
    max[0] - min[0] === SCREW_HEAD &&
    max[1] - min[1] === SCREW_HEAD &&
    defaultRotation.every((angle) => angle === 0)
  )
}

/**
 * A screw put in a hole by hand: exactly on it, and as high as a screw found on the bed's photo
 * can be, since nobody has measured it.
 */
export function screwFixture([x, y]: Vec2, name: string): FixtureInstance {
  return {
    ...fixtureInstance({
      id: newId(),
      name,
      kind: "other",
      color: "#d97706",
      defaultEnabled: false,
      defaultPosition: [x, y, 0],
      defaultRotation: [0, 0, 0],
      model: boxModel(SCREW_HEAD, SCREW_HEAD, OBSTACLE_HEIGHT),
    }),
    heightUnknown: true,
  }
}
