import {
  clampSlot,
  moveClamp,
  screwOfClamp,
  turnClamp,
} from "@/domain/fixtures/clamp-slide"
import { fixtureBounds } from "@/domain/fixtures/definitions"
import type { FixtureInstance } from "@/domain/fixtures/definitions"
import { fixtureSolids, solidOutline } from "@/domain/fixtures/solids"
import type { Vec2 } from "@/domain/geometry/frame"
import type { Point3 } from "@/domain/nc/gcode"
import { toMicrometre } from "@/domain/primitives"

/** The displacement that keeps a clamp on its screw, or null for an ordinary move. */
export function clampDelta(
  instance: FixtureInstance,
  raw: Point3,
  holes: readonly Vec2[],
  free: readonly Vec2[]
): Point3 | null {
  if (
    instance.locked ||
    instance.definition.kind !== "clamp" ||
    !screwOfClamp(instance, holes)
  )
    return null
  const [x, y] = instance.position
  const moved = moveClamp(instance, [x + raw[0], y + raw[1]], holes, free)
  return [
    toMicrometre(moved.position[0] - x),
    toMicrometre(moved.position[1] - y),
    0,
  ]
}

/** How far past a clamp's end its turn handle is, in millimetres. */
const HANDLE_REACH = 12
/** A turning clamp steps by a degree, and stops on the bed's own directions when this near. */
const TURN_STEP = 1
const TURN_SNAP = 4
const QUARTER = 90

/** A clamp's turn handle: the screw it turns about, and where it is drawn, on the bed. */
export type ClampHandle = {
  readonly pivot: Vec2
  readonly position: Point3
}

/** A clamp turned about its screw. */
export type ClampTurn = Pick<FixtureInstance, "position" | "rotation">

/**
 * The handle that turns a clamp about its screw: in line with its slot, past the end farthest
 * from the screw. Null for a locked clamp, one on no screw, and any other fixture.
 */
export function clampHandle(
  instance: FixtureInstance,
  holes: readonly Vec2[]
): ClampHandle | null {
  if (instance.locked || !instance.enabled) return null
  const slot = clampSlot(instance)
  const pivot = screwOfClamp(instance, holes)
  const bounds = fixtureBounds(instance)
  if (!slot || !pivot || !bounds) return null
  const [[ax, ay], [bx, by]] = slot
  const length = Math.hypot(bx - ax, by - ay)
  if (!length) return null
  const along: Vec2 = [(bx - ax) / length, (by - ay) / length]
  const reaches = fixtureSolids([instance])
    .flatMap((solid) => solidOutline(solid))
    .map(([x, y]) => (x - pivot[0]) * along[0] + (y - pivot[1]) * along[1])
  const far = Math.max(...reaches)
  const near = Math.min(...reaches)
  if (!Number.isFinite(far) || !Number.isFinite(near)) return null
  const reach = far >= -near ? far + HANDLE_REACH : near - HANDLE_REACH
  return {
    pivot,
    position: [
      pivot[0] + along[0] * reach,
      pivot[1] + along[1] * reach,
      bounds.max[2],
    ],
  }
}

const angleFrom = (pivot: Vec2, point: Vec2) =>
  (Math.atan2(point[1] - pivot[1], point[0] - pivot[0]) * 180) / Math.PI

/** An angle between -180 (left out) and 180 degrees. */
function halfTurn(angle: number) {
  const turned = ((angle % 360) + 360) % 360
  return turned > 180 ? turned - 360 : turned
}

/**
 * A clamp turned about its screw as its handle goes from one point to another: by whole degrees,
 * held on the bed's own directions when near one, unless `free`.
 */
export function clampTurned(
  instance: FixtureInstance,
  pivot: Vec2,
  from: Vec2,
  to: Vec2,
  free = false
): ClampTurn {
  const asked =
    instance.rotation[2] + angleFrom(pivot, to) - angleFrom(pivot, from)
  const square = Math.round(asked / QUARTER) * QUARTER
  const held = !free && Math.abs(asked - square) <= TURN_SNAP
  const angle = held ? square : Math.round(asked / TURN_STEP) * TURN_STEP
  return turnClamp(instance, halfTurn(angle), pivot)
}
