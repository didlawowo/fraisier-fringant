import { moveClamp, screwOfClamp } from "@/domain/fixtures/clamp-slide"
import type { FixtureInstance } from "@/domain/fixtures/definitions"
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
