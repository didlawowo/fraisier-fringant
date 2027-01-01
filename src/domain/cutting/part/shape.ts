import { areaD, simplifyPathsD } from "clipper2-ts"
import type { PathD } from "clipper2-ts"
import { COORDINATE_LIMIT, fail, ok } from "../../primitives"
import type { Result } from "../../primitives"
import { areaOf, joined, unite, wide } from "./region"
import type { Region } from "./region"
import type { PartFace, PartShape } from "./source"

/** A model's triangles, in millimetres with Z up. */
export type PartMesh = {
  readonly positions: ArrayLike<number>
  readonly indices: ArrayLike<number>
}

export type PartShapeError =
  "empty" | "sloped" | "hidden-underside" | "several-parts" | "too-complex"

type Point = readonly [number, number, number]
type Triangle = readonly [Point, Point, Point]

export const PART_FACES: readonly PartFace[] = [
  "top",
  "bottom",
  "front",
  "back",
  "left",
  "right",
]

/** Turns the model, never mirroring it, so that a face looks up at the cutter. */
const TURNS: Readonly<Record<PartFace, (point: Point) => Point>> = {
  top: (point) => point,
  bottom: ([x, y, z]) => [x, -y, -z],
  front: ([x, y, z]) => [x, z, -y],
  back: ([x, y, z]) => [x, -z, y],
  left: ([x, y, z]) => [-y, z, -x],
  right: ([x, y, z]) => [y, z, x],
}

/** Steeper than this from level, a face is a slope; closer than `UPRIGHT` to it, a wall. */
const LEVEL = 0.9999
const UPRIGHT = 0.001
/** Heights closer than this are one level, mm. */
const SAME_DEPTH = 0.01
/** Narrower than twice this is a gap between triangles, not a shape, mm. */
const SEAM = 0.001
/** Slivers of triangles may lean by rounding; a real slope is larger, mm². */
const STRAY_AREA = 0.02
const MAX_TRIANGLES = 500_000
const MAX_LEVELS = 50
const MAX_RINGS = 1_000
const MAX_POINTS = 20_000

const rounded = (value: number) => Number(value.toFixed(4)) + 0

function trianglesOf(
  { positions, indices }: PartMesh,
  face: PartFace
): Triangle[] {
  const turn = TURNS[face]
  const corner = (index: number): Point => {
    const at = indices[index] * 3
    return turn([positions[at], positions[at + 1], positions[at + 2]])
  }
  const triangles: Triangle[] = []
  for (let index = 0; index + 2 < indices.length; index += 3)
    triangles.push([corner(index), corner(index + 1), corner(index + 2)])
  return triangles
}

const cross = (a: Point, b: Point, c: Point): Point => {
  const [ux, uy, uz] = [b[0] - a[0], b[1] - a[1], b[2] - a[2]]
  const [vx, vy, vz] = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
  return [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]
}

/** Six times the signed volume under the triangles: negative when the model is inside out. */
const volume = (triangles: readonly Triangle[]) =>
  triangles.reduce(
    (sum, [a, b, c]) => sum + cross(a, b, c)[2] * (a[2] + b[2] + c[2]),
    0
  )

type Flats = {
  /** The areas facing the cutter, by height. */
  readonly up: Map<number, { height: number; triangles: Region }>
  readonly upArea: number
  readonly downArea: number
  /** What faces down above the model's lowest face. */
  readonly hiddenArea: number
  readonly slopedArea: number
}

function flatsOf(triangles: readonly Triangle[], lowest: number): Flats {
  const up: Flats["up"] = new Map()
  const areas = { up: 0, down: 0, hidden: 0, sloped: 0 }
  const side = volume(triangles) < 0 ? -1 : 1
  for (const [a, b, c] of triangles) {
    const normal = cross(a, b, c)
    const double = Math.hypot(...normal)
    if (!(double > 1e-9)) continue
    const lift = (side * normal[2]) / double
    if (Math.abs(lift) < UPRIGHT) continue
    const rise = Math.max(a[2], b[2], c[2]) - Math.min(a[2], b[2], c[2])
    if (Math.abs(lift) < LEVEL || rise > SAME_DEPTH) {
      areas.sloped += double / 2
      continue
    }
    const height = (a[2] + b[2] + c[2]) / 3
    if (lift < 0) {
      areas.down += double / 2
      if (height - lowest > SAME_DEPTH) areas.hidden += double / 2
      continue
    }
    areas.up += double / 2
    const key = Math.round(height / SAME_DEPTH)
    const level = up.get(key) ??
      up.get(key - 1) ??
      up.get(key + 1) ?? { height, triangles: [] }
    if (!level.triangles.length) up.set(key, level)
    level.triangles.push([a, b, c].map(([x, y]) => ({ x, y })))
  }
  return {
    up,
    upArea: areas.up,
    downArea: areas.down,
    hiddenArea: areas.hidden,
    slopedArea: areas.sloped,
  }
}

/** An area united from triangles, without the seams rounding leaves between them. */
const seamless = (region: Region): Region =>
  region.filter((path) =>
    wide([areaD(path) > 0 ? path : [...path].reverse()], SEAM)
  )

/** A ring as the project stores it: to 0.0001 mm from the part's centre. */
function storedRing(path: PathD, [cx, cy]: readonly [number, number]) {
  const ring = path.map(({ x, y }): [number, number] => [
    rounded(x - cx),
    rounded(y - cy),
  ])
  return ring.filter(([x, y], index) => {
    const [u, v] = ring[(index + 1) % ring.length]
    return x !== u || y !== v
  })
}

/**
 * The flat levels a straight cutter makes from one side of a model. Refuses what it cannot: a
 * sloped or rounded face, anything hidden under the part, and more than one part.
 */
export function readPartShape(
  mesh: PartMesh,
  face: PartFace
): Result<PartShape, PartShapeError> {
  if (mesh.indices.length / 3 > MAX_TRIANGLES) return fail("too-complex")
  const triangles = trianglesOf(mesh, face)
  const min = [Infinity, Infinity, Infinity]
  const max = [-Infinity, -Infinity, -Infinity]
  for (const triangle of triangles)
    for (const point of triangle) {
      // An index outside the positions gives no number at all.
      if (!point.every(Number.isFinite)) return fail("empty")
      point.forEach((value, axis) => {
        min[axis] = Math.min(min[axis], value)
        max[axis] = Math.max(max[axis], value)
      })
    }
  const size = max.map((value, axis) => value - min[axis])
  if (!size.every((value) => value > SAME_DEPTH && value <= COORDINATE_LIMIT))
    return fail("empty")

  const flats = flatsOf(triangles, min[2])
  const tolerance = Math.max(STRAY_AREA, flats.upArea * 0.00001)
  if (flats.slopedArea > STRAY_AREA) return fail("sloped")
  // A closed solid shows the cutter as much as it lies on, whatever its steps.
  if (Math.abs(flats.upArea - flats.downArea) > tolerance) return fail("empty")
  if (flats.hiddenArea > tolerance) return fail("hidden-underside")

  const levels = [...flats.up.values()]
    .sort((a, b) => b.height - a.height)
    .map(({ height, triangles: faces }) => ({
      depth: Math.max(0, rounded(max[2] - height)),
      region: seamless(simplifyPathsD(unite(faces), 0.0005, true)),
    }))
    .filter(({ region }) => region.length > 0)
  if (!levels.length || levels[0].depth > SAME_DEPTH) return fail("empty")
  const whole = joined(...levels.map(({ region }) => region))
  if (flats.upArea - areaOf(whole) > tolerance * 2)
    return fail("hidden-underside")
  if (whole.filter((path) => areaD(path) > 0).length > 1)
    return fail("several-parts")
  if (
    levels.length > MAX_LEVELS ||
    levels.some(
      ({ region }) =>
        region.length > MAX_RINGS ||
        region.some((path) => path.length > MAX_POINTS)
    )
  )
    return fail("too-complex")

  const centre = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2] as const
  return ok({
    width: rounded(size[0]),
    depth: rounded(size[1]),
    height: rounded(size[2]),
    levels: levels.map(({ depth, region }, index) => ({
      depth: index ? depth : 0,
      rings: region
        .map((path) => storedRing(path, centre))
        .filter((ring) => ring.length > 2),
    })),
  })
}

/** The sides a straight cutter can make the model from. */
export const partFaces = (mesh: PartMesh): PartFace[] =>
  PART_FACES.filter((face) => readPartShape(mesh, face).ok)
