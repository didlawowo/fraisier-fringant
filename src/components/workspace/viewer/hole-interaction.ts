import { clampSlot } from "@/domain/fixtures/clamp-slide"
import type { FixtureInstance } from "@/domain/fixtures/definitions"
import type { Vec2 } from "@/domain/geometry/frame"
import { toMicrometre } from "@/domain/primitives"

/** How far the pointer may be from a bed hole, in millimetres. */
export const HOLE_REACH = 5

/** The nearest hole within reach of a point, or null when there is none. */
export function holeAt(point: Vec2, holes: readonly Vec2[]): Vec2 | null {
  let nearest: Vec2 | null = null
  let distance = HOLE_REACH
  for (const hole of holes) {
    const candidate = Math.hypot(hole[0] - point[0], hole[1] - point[1])
    if (candidate > distance) continue
    if (nearest && candidate === distance) continue
    nearest = hole
    distance = candidate
  }
  return nearest
}

/** Places a clamp's slot middle on a hole, without changing its height or rotation. */
export function clampOnHole(
  instance: FixtureInstance,
  hole: Vec2
): FixtureInstance {
  const slot = clampSlot(instance)
  if (!slot) return instance
  const [start, end] = slot
  const middle: Vec2 = [(start[0] + end[0]) / 2, (start[1] + end[1]) / 2]
  const [x, y, z] = instance.position
  return {
    ...instance,
    position: [
      toMicrometre(x + hole[0] - middle[0]),
      toMicrometre(y + hole[1] - middle[1]),
      z,
    ],
  }
}

/** Whether a free hole can open the add-fixture menu at the pointer. */
export function canAddOnHole(state: {
  readonly picking: boolean
  readonly moving: boolean
  readonly onItem: boolean
  readonly onCutoutSelected: boolean
}): boolean {
  return !(
    state.picking ||
    state.moving ||
    state.onItem ||
    state.onCutoutSelected
  )
}
