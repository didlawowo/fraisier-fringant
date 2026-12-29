import type { Vec2 } from "@/domain/geometry/frame"
import { gapBetween } from "@/domain/geometry/convex"
import { toMicrometre } from "@/domain/primitives"
import { fixtureModelMountPoints } from "./catalog"
import { fixturePointOnBed } from "./definitions"
import type { FixtureInstance } from "./definitions"

/** How far from its screw a clamp's slot is pulled, past an end or sideways, before it takes another. */
export const CHANGE_SCREW_DISTANCE = 15

/**
 * How far from the middle of its slot a clamp's screw may be found: a clamp placed from the bed's
 * photo is a few millimetres off, and its screw plays in the slot.
 */
export const SLOT_REACH = 5

/** Where a clamp goes, and the hole its screw is in; none for a clamp on no screw. */
export type ClampMove = {
  readonly position: FixtureInstance["position"]
  readonly hole: Vec2 | null
}

const minus = (a: Vec2, b: Vec2): Vec2 => [a[0] - b[0], a[1] - b[1]]

const gap = (a: Vec2, b: Vec2) => Math.hypot(...minus(a, b))

/**
 * The line a clamp's screw slides along, from one end of its slot to the other, on the bed; null
 * for a fixture without a slot.
 */
export function clampSlot(
  instance: FixtureInstance
): readonly [Vec2, Vec2] | null {
  const { kind, model } = instance.definition
  if (kind !== "clamp" || !model) return null
  const ends = fixtureModelMountPoints(model)
    .filter(({ id }) => id.startsWith("slot-end"))
    .map(({ position }): Vec2 => {
      const [x, y] = fixturePointOnBed(instance, position)
      return [x, y]
    })
  return ends.length === 2 ? [ends[0], ends[1]] : null
}

const middle = ([a, b]: readonly [Vec2, Vec2]): Vec2 => [
  (a[0] + b[0]) / 2,
  (a[1] + b[1]) / 2,
]

const nearest = (holes: readonly Vec2[], to: Vec2): Vec2 | null =>
  holes.reduce<Vec2 | null>(
    (best, hole) => (best && gap(best, to) <= gap(hole, to) ? best : hole),
    null
  )

/** The hole a clamp's screw is in: the one under its slot, the nearest its middle of several. */
export function screwOfClamp(
  instance: FixtureInstance,
  holes: readonly Vec2[]
): Vec2 | null {
  const slot = clampSlot(instance)
  if (!slot) return null
  return nearest(
    holes.filter((hole) => gapBetween([hole], slot) <= SLOT_REACH),
    middle(slot)
  )
}

/** The point of a slot nearest a hole. */
function onSlot([start, end]: readonly [Vec2, Vec2], hole: Vec2): Vec2 {
  const along = minus(end, start)
  const from = minus(hole, start)
  const length2 = along[0] ** 2 + along[1] ** 2
  if (!length2) return start
  const part = (from[0] * along[0] + from[1] * along[1]) / length2
  const held = Math.min(1, Math.max(0, part))
  return [start[0] + held * along[0], start[1] + held * along[1]]
}

/**
 * Where a clamp pulled to `to` (X and Y) goes: as near as its screw lets it, which stays in the
 * middle of the slot's width, between its ends. Pulled well away from it, past an end or sideways,
 * it takes the nearest of the free holes instead. A clamp on no screw goes where it is pulled, and
 * its height never changes.
 */
export function moveClamp(
  instance: FixtureInstance,
  to: Vec2,
  holes: readonly Vec2[],
  free: readonly Vec2[]
): ClampMove {
  const { position } = instance
  const current = screwOfClamp(instance, holes)
  if (instance.locked || !to.every(Number.isFinite))
    return { position, hole: current }
  const asked: FixtureInstance = {
    ...instance,
    position: [to[0], to[1], position[2]],
  }
  const slot = clampSlot(asked)
  if (!slot || !current) return { position: asked.position, hole: null }
  const far = gapBetween([current], slot) > CHANGE_SCREW_DISTANCE
  const other = far ? nearest(free, middle(slot)) : null
  const hole = other ?? current
  const [dx, dy] = minus(hole, onSlot(slot, hole))
  return {
    position: [toMicrometre(to[0] + dx), toMicrometre(to[1] + dy), position[2]],
    hole,
  }
}

/** A clamp turned to an angle about Z, in degrees, around its screw rather than its own middle. */
export function turnClamp(
  instance: FixtureInstance,
  angle: number,
  hole: Vec2
): Pick<FixtureInstance, "position" | "rotation"> {
  const { position, rotation } = instance
  if (instance.locked || ![angle, ...hole].every(Number.isFinite))
    return { position, rotation }
  const [x, y] = minus([position[0], position[1]], hole)
  const turn = ((angle - rotation[2]) * Math.PI) / 180
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
  return {
    position: [
      toMicrometre(hole[0] + x * cos - y * sin),
      toMicrometre(hole[1] + x * sin + y * cos),
      position[2],
    ],
    rotation: [rotation[0], rotation[1], angle],
  }
}
