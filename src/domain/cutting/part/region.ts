import {
  EndType,
  FillRule,
  JoinType,
  areaD,
  differenceD,
  inflatePathsD,
  intersectD,
  simplifyPathsD,
  unionD,
} from "clipper2-ts"
import type { PathsD } from "clipper2-ts"
import type { Vec2 } from "../../geometry/frame"

/** Flat areas, holes included: outer rings run anticlockwise and holes clockwise. */
export type Region = PathsD
export type Ring = readonly Vec2[]

/** How far an offset's chords may stand from the true arc, mm. */
const ARC_TOLERANCE = 0.002
/** Areas this thin come from rounding, not from the part, mm. */
export const SLIVER = 0.003
/** Decimals kept while clipping, mm. */
const PRECISION = 5

export const regionOf = (rings: readonly Ring[]): Region =>
  rings.map((ring) => ring.map(([x, y]) => ({ x, y })))

export const ringsOf = (region: Region): Vec2[][] =>
  region.map((path) => path.map(({ x, y }): Vec2 => [x, y]))

export const areaOf = (region: Region) =>
  region.reduce((sum, path) => sum + areaD(path), 0)

export const unite = (...regions: readonly Region[]): Region =>
  unionD(regions.flat(), [], FillRule.NonZero, PRECISION)

export const without = (region: Region, taken: Region): Region =>
  differenceD(region, taken, FillRule.NonZero, PRECISION)

export const common = (a: Region, b: Region): Region =>
  intersectD(a, b, FillRule.NonZero, PRECISION)

/** Paths this thin are left by clipping's rounding, mm: which way they run means nothing. */
const DUST = 1e-4

/** Clipper takes a region's direction from one path: dust running the other way empties it all. */
export const withoutDust = (region: Region): Region =>
  region.filter((path) => {
    const length = path.reduce((sum, { x, y }, index) => {
      const next = path[(index + 1) % path.length]
      return sum + Math.hypot(next.x - x, next.y - y)
    }, 0)
    return Math.abs(areaD(path)) > DUST * length
  })

/** Everything within `by` of the region; what is deeper than `-by` inside it when negative. */
export const grow = (region: Region, by: number): Region =>
  simplifyPathsD(
    inflatePathsD(
      withoutDust(region),
      by,
      JoinType.Round,
      EndType.Polygon,
      2,
      PRECISION,
      ARC_TOLERANCE
    ),
    ARC_TOLERANCE / 2,
    true
  )

/** Areas joined across the seams that rounding leaves between them. */
export const joined = (...regions: readonly Region[]): Region =>
  grow(grow(unite(...regions), SLIVER), -SLIVER)

/** What a disc of radius `radius` sweeps going round closed rings. */
export const swept = (rings: readonly Ring[], radius: number): Region =>
  inflatePathsD(
    regionOf(rings),
    radius,
    JoinType.Round,
    EndType.Joined,
    2,
    PRECISION,
    ARC_TOLERANCE
  )

/** The region with its holes filled. */
export const filled = (region: Region): Region =>
  unite(region.filter((path) => areaD(path) > 0))

/** Its holes, as areas of their own. */
export const holesOf = (region: Region): Region[] =>
  region.filter((path) => areaD(path) < 0).map((path) => [[...path].reverse()])

/** Whether a region is somewhere wider than twice `half`. */
export const wide = (region: Region, half = SLIVER) =>
  region.length > 0 && grow(region, -half).length > 0

/** The separate pieces of a region, each with its own holes. */
export function pieces(region: Region): Region[] {
  const outers = region.filter((path) => areaD(path) > 0)
  if (outers.length < 2) return outers.length ? [region] : []
  return outers.map((outer) => common(region, [outer]))
}
