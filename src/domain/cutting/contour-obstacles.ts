import { fixtureModelMountPoints } from "../fixtures/catalog"
import { fixturePointOnBed, namedFixtures } from "../fixtures/definitions"
import type { FixtureInstance } from "../fixtures/definitions"
import type { FixtureKit } from "../fixtures/fixture-kit"
import { fixtureSolids, restingOn, solidOutline } from "../fixtures/solids"
import type { Solid } from "../fixtures/solids"
import type { Vec2 } from "../geometry/frame"
import { boundsOf, rectCorners } from "../geometry/rect"
import { plateStockShape } from "../plate/bed-conflicts"
import type { Plate } from "../plate/plate"
import { PHOTO_MARGIN } from "../probing/tasks/origin/reach"
import type { Point3 } from "../primitives"
import type { ContourClearanceInput } from "./clearance"
import type { ContourShape } from "./contour"
import type { contourFrame } from "./contour-frame"

export type ContourObstacle = ContourClearanceInput["obstacles"][number]
type Obstacle = ContourObstacle
type Contact = ContourClearanceInput["clampContacts"][number]

// The same conservative screw envelope as the probing world: the exact screw is not persisted.
const SCREW_HALF = 5
const SCREW_ABOVE = 15

function screws(
  instance: FixtureInstance,
  name: string,
  solids: readonly Solid[],
  holes: readonly Vec2[]
): Obstacle[] {
  const model = instance.definition.model
  if (!model || !solids.length) return []
  const { min, max } = model.bounds
  const middleX = (min[0] + max[0]) / 2
  const middleY = (min[1] + max[1]) / 2
  const half = Math.abs(max[0] - min[0] - (max[1] - min[1])) / 2
  const along: Point3[] =
    max[0] - min[0] >= max[1] - min[1]
      ? [
          [middleX - half, middleY, min[2]],
          [middleX + half, middleY, min[2]],
        ]
      : [
          [middleX, middleY - half, min[2]],
          [middleX, middleY + half, min[2]],
        ]
  const ends = fixtureModelMountPoints(model)
    .filter((point) => point.id.startsWith("slot-end"))
    .map((point) => point.position)
  const slot = (ends.length === 2 ? ends : along).map((point) => {
    const [x, y] = fixturePointOnBed(instance, point)
    return [x, y] as Vec2
  })
  const bottom = Math.min(...solids.map((solid) => solid.min[2]))
  const top = Math.max(...solids.map((solid) => solid.max[2])) + SCREW_ABOVE
  const [a, b] = slot
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const length2 = dx * dx + dy * dy
  const possible = holes.filter(([x, y]) => {
    const t =
      length2 === 0
        ? 0
        : Math.max(
            0,
            Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / length2)
          )
    return Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy) <= SCREW_HALF
  })
  const envelope = (points: readonly Vec2[]): Obstacle => {
    const bounds = boundsOf(points)!
    return {
      kind: "screw",
      name,
      min: [bounds.min[0] - SCREW_HALF, bounds.min[1] - SCREW_HALF, bottom],
      max: [bounds.max[0] + SCREW_HALF, bounds.max[1] + SCREW_HALF, top],
      ...(instance.fromPhoto && { fromPhoto: true }),
      ...(instance.heightUnknown && { heightUnknown: true }),
    }
  }
  // With no identifiable hole, the screw can be anywhere along the slot.
  return possible.length
    ? possible.map((hole) => envelope([hole]))
    : [envelope(slot)]
}

/** Fixture solids and contacts of one owner, expressed in the target plate's frame.
 * A shared clamp rests on all the actual material underneath it, not just its owner. */
export function fixtureObstacles(
  owner: Plate,
  plate: Plate,
  kit: FixtureKit,
  frame: ReturnType<typeof contourFrame>,
  supports: readonly Plate[]
) {
  const stocks = supports.flatMap((support) => {
    const stock = plateStockShape(support)
    return stock?.parts ?? (stock ? [stock] : [])
  })
  const solids = restingOn(fixtureSolids(owner.setup.fixtures), stocks)
  const fixtures = new Map(
    namedFixtures(owner.setup.fixtures).map(({ instance, name }) => [
      name,
      instance,
    ])
  )
  const holes = kit.screwHoles(owner.setup.fixtures)
  const obstacles: Obstacle[] = solids.map((solid) => ({
    ...solid,
    kind:
      fixtures.get(solid.name)?.definition.kind === "clamp" ? "clamp" : "other",
  }))
  const clampContacts: Contact[] = []
  const topZ = frame.topZ + plate.setup.workOrigin[2]
  for (const [name, instance] of fixtures) {
    if (!instance.enabled || instance.definition.kind !== "clamp") continue
    const own = solids.filter((solid) => solid.name === name)
    // Only the underside that actually rests on the top of the material can hold it.
    for (const solid of own) {
      if (
        !instance.fromPhoto &&
        !instance.heightUnknown &&
        Math.abs(solid.min[2] - topZ) <= 0.001
      )
        clampContacts.push({
          name,
          outline: solidOutline(solid).map(frame.local),
        })
    }
    obstacles.push(...screws(instance, name, own, holes))
  }
  return {
    clampContacts,
    obstacles: obstacles.map((solid) => obstacleInFrame(solid, plate, frame)),
  }
}

/** Apply the same stock-local transform and photo uncertainty to every obstacle. */
export function obstacleInFrame(
  solid: Obstacle,
  plate: Plate,
  frame: ReturnType<typeof contourFrame>
): Obstacle {
  const outline = solidOutline(solid).map(frame.local)
  const extent = boundsOf(outline)!
  // The photo places a fixture roughly: it may stand anywhere within its margin.
  const grow = solid.fromPhoto ? PHOTO_MARGIN : 0
  const bounds = {
    min: [extent.min[0] - grow, extent.min[1] - grow] as const,
    max: [extent.max[0] + grow, extent.max[1] + grow] as const,
  }
  const footprint = grow ? rectCorners(bounds) : outline
  const originZ = plate.setup.workOrigin[2]
  return {
    ...solid,
    footprint,
    min: [bounds.min[0], bounds.min[1], solid.min[2] - originZ],
    max: [bounds.max[0], bounds.max[1], solid.max[2] - originZ],
  }
}

export function contourObstacles(
  plate: Plate,
  kit: FixtureKit,
  frame: ReturnType<typeof contourFrame>,
  supports: readonly Plate[] = [plate]
) {
  const result = fixtureObstacles(plate, plate, kit, frame, supports)
  if (kit.toolSensor)
    result.obstacles.push(
      obstacleInFrame(
        {
          kind: "other",
          name: "Tool sensor",
          min: [...kit.toolSensor.min] as Point3,
          max: [...kit.toolSensor.max] as Point3,
        },
        plate,
        frame
      )
    )
  return result
}

/** Outer envelope of a prior or subsequent contour's removed area. Rounded corners are
 * conservatively covered by their rectangle; circles use a circumscribed regular polygon. */
export function contourArea(shape: ContourShape, extra: number): Vec2[] {
  if (shape.kind === "rectangle")
    return rectCorners({
      min: [shape.min[0] - extra, shape.min[1] - extra],
      max: [shape.max[0] + extra, shape.max[1] + extra],
    })
  const count = 64
  const radius = (shape.radius + extra) / Math.cos(Math.PI / count)
  return Array.from({ length: count }, (_, index) => {
    const angle = (2 * Math.PI * index) / count
    return [
      shape.center[0] + radius * Math.cos(angle),
      shape.center[1] + radius * Math.sin(angle),
    ]
  })
}
