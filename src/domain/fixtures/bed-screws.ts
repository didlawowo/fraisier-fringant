import type { Vec2 } from "@/domain/geometry/frame"
import { gapBetween } from "@/domain/geometry/convex"
import { boxRect, rectCorners } from "@/domain/geometry/rect"
import { newId, toMicrometre } from "@/domain/primitives"
import { plateStockShape } from "@/domain/plate/bed-conflicts"
import type { Plate } from "@/domain/plate/plate"
import { OBSTACLE_HEIGHT } from "./bed-obstacles"
import { clampSlot, screwOfClamp } from "./clamp-slide"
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
 * The holes that can still take a screw: no stock over them, no fixture either, and no clamp
 * screwed in them. `moving` is a clamp being moved, which takes no hole itself.
 */
export function freeScrewHoles(
  kit: ScrewKit,
  plates: readonly ScrewPlate[],
  moving?: string
): Vec2[] {
  const holes = bedScrewHoles(kit, plates)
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
  const taken = new Set(
    fixtures.flatMap((fixture) => {
      const hole = screwOfClamp(fixture, holes)
      return hole ? [hole] : []
    })
  )
  return holes.filter(
    (hole) =>
      !taken.has(hole) &&
      [...covers, ...slots].every(
        (outline) => gapBetween([hole], outline) > SCREW_SHANK_RADIUS
      )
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
