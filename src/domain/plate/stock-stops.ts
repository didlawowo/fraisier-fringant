import { gapBetween } from "../geometry/convex"
import type { Vec2 } from "../geometry/frame"
import { rectCorners } from "../geometry/rect"
import { plateStockShape } from "./bed-conflicts"
import type { BedPlate } from "./bed-conflicts"
import { isScrew } from "../fixtures/bed-screws"
import { fixtureBounds } from "../fixtures/definitions"
import type { FixtureInstance } from "../fixtures/definitions"
import { toMicrometre } from "../primitives"

/** The radius of the shank of a screw in the bed. */
export const STOCK_STOP_RADIUS = 2.5

/** A screw whose shank can stop a stock edge, or something as small a photo shows. */
export type StockStop = {
  readonly id: string
  readonly name: string
  readonly center: Vec2
  readonly radius: number
  /** Nobody said it is a screw: it is only as small as one. */
  readonly unidentified?: boolean
}

/**
 * The small obstacles that are screws, found on the bed photo or put in a hole by hand: their
 * footprint, not the head's drawing, decides whether they can serve as a stop.
 */
export function stockStops(fixtures: readonly FixtureInstance[]): StockStop[] {
  return fixtures.flatMap((fixture) => {
    if (
      !fixture.enabled ||
      !(fixture.fromPhoto || fixture.heightUnknown) ||
      fixture.definition.kind !== "other"
    )
      return []
    const model = fixture.definition.model
    const bounds = fixtureBounds(fixture)
    if (!model || !bounds) return []
    const width = model.bounds.max[0] - model.bounds.min[0]
    const depth = model.bounds.max[1] - model.bounds.min[1]
    if (
      width < 6 ||
      width > 14 ||
      depth < 6 ||
      depth > 14 ||
      !Number.isFinite(width) ||
      !Number.isFinite(depth)
    )
      return []
    return [
      {
        id: fixture.id,
        name: fixture.definition.name,
        center: [
          (bounds.min[0] + bounds.max[0]) / 2,
          (bounds.min[1] + bounds.max[1]) / 2,
        ] as Vec2,
        radius: STOCK_STOP_RADIUS,
        ...(!isScrew(fixture) && { unidentified: true }),
      },
    ]
  })
}

/** How far a piece may be from a screw's shank and still rest against it, in millimetres. */
export const STOP_CONTACT = 0.5

/**
 * What a screw does beside the pieces on its bed: a piece rests against its shank, or none does
 * and the nearest is about `gap` millimetres away (null without any piece). Null for a fixture
 * that is no screw, nor as small as one.
 */
export type ScrewRole = Pick<StockStop, "unidentified"> &
  (
    | { readonly kind: "stop" }
    | { readonly kind: "apart"; readonly gap: number | null }
    /** A piece lies over its hole: one of the two is misplaced. */
    | { readonly kind: "covered" }
  )

/** Reads a screw's role from where the pieces of `plates`, which share its bed, are. */
export function screwRole(
  fixture: FixtureInstance,
  plates: readonly BedPlate[]
): ScrewRole | null {
  const stop = stockStops([fixture]).at(0)
  if (!stop) return null
  const { unidentified } = stop
  const gaps = plates.flatMap((plate) => {
    const shape = plateStockShape(plate)
    if (!shape) return []
    const parts = (shape.parts ?? [shape]).map(
      (part) =>
        gapBetween([stop.center], part.footprint ?? rectCorners(part)) -
        stop.radius
    )
    return [Math.min(...parts)]
  })
  if (!gaps.length) return { kind: "apart", gap: null, unidentified }
  const gap = Math.min(...gaps)
  if (gap < -STOP_CONTACT) return { kind: "covered", unidentified }
  return gap <= STOP_CONTACT
    ? { kind: "stop", unidentified }
    : { kind: "apart", gap, unidentified }
}

type Candidate = {
  readonly stop: StockStop
  readonly side: number
  readonly gap: number
  readonly normal: Vec2
  readonly correction: Vec2
}

const dot = (a: Vec2, b: Vec2) => a[0] * b[0] + a[1] * b[1]
const cross = (a: Vec2, b: Vec2) => a[0] * b[1] - a[1] * b[0]
const parallel = (a: Vec2, b: Vec2) => Math.abs(cross(a, b)) < 1e-8

function safeDelta(delta: Vec2): Vec2 {
  return Number.isFinite(delta[0]) && Number.isFinite(delta[1])
    ? [delta[0], delta[1]]
    : [0, 0]
}

/** The sides of a moved stock within a distance of a screw's shank, and what rests each on it. */
function sidesNearStops(
  corners: readonly Vec2[],
  delta: Vec2,
  stops: readonly StockStop[],
  distance: number
): Candidate[] {
  const moved = corners.map(
    (corner) => [corner[0] + delta[0], corner[1] + delta[1]] as Vec2
  )
  const area =
    moved.reduce(
      (sum, corner, index) =>
        sum + cross(corner, moved[(index + 1) % moved.length]),
      0
    ) / 2
  if (!Number.isFinite(area) || Math.abs(area) < 1e-12) return []
  const orientation = area > 0 ? 1 : -1
  const candidates: Candidate[] = []
  for (let side = 0; side < moved.length; side++) {
    const start = moved[side]
    const end = moved[(side + 1) % moved.length]
    const dx = end[0] - start[0]
    const dy = end[1] - start[1]
    const length = Math.hypot(dx, dy)
    if (!(length > 1e-9) || !Number.isFinite(length)) continue
    const tangent: Vec2 = [dx / length, dy / length]
    const normal: Vec2 = [orientation * tangent[1], -orientation * tangent[0]]
    for (const stop of stops) {
      const relative: Vec2 = [
        stop.center[0] - start[0],
        stop.center[1] - start[1],
      ]
      const along = dot(relative, tangent)
      if (along < 0 || along > length) continue
      const outside = dot(relative, normal)
      if (!Number.isFinite(outside)) continue
      const amount = outside - stop.radius
      const gap = Math.abs(amount)
      if (!Number.isFinite(gap) || gap > distance) continue
      candidates.push({
        stop,
        side,
        gap,
        normal,
        correction: [normal[0] * amount, normal[1] * amount],
      })
    }
  }
  return candidates
}

/**
 * Corrects a requested stock displacement so nearby sides touch screw shanks. The contour is
 * ordered around the stock, as `stockCorners` returns it; the screw's centre must project onto
 * that side. The correction puts the screw outside the side, even when the requested move had
 * put it inside. Parallel sides compete by their gap, while two non-parallel sides are solved
 * together so a stock can settle into a corner.
 */
export function snapStockToStops(
  corners: readonly Vec2[],
  delta: Vec2,
  stops: readonly StockStop[],
  snapDistance: number
): Vec2 {
  const requested = safeDelta(delta)
  if (corners.length !== 4 || !stops.length || !(snapDistance >= 0))
    return requested
  const candidates = sidesNearStops(corners, requested, stops, snapDistance)
  const nearest = new Map<number, Candidate>()
  for (const candidate of candidates) {
    const previous = nearest.get(candidate.side)
    if (!previous || candidate.gap < previous.gap)
      nearest.set(candidate.side, candidate)
  }
  const choices = [...nearest.values()].sort((a, b) => a.gap - b.gap)
  const chosen: Candidate[] = []
  for (const choice of choices) {
    if (chosen.some((other) => parallel(other.normal, choice.normal))) continue
    chosen.push(choice)
    if (chosen.length === 2) break
  }
  let correction: Vec2 = [0, 0]
  if (chosen.length === 1) correction = chosen[0].correction
  if (chosen.length === 2) {
    const [first, second] = chosen
    const determinant = cross(first.normal, second.normal)
    if (Math.abs(determinant) > 1e-8) {
      const firstAmount = dot(first.correction, first.normal)
      const secondAmount = dot(second.correction, second.normal)
      correction = [
        (firstAmount * second.normal[1] - first.normal[1] * secondAmount) /
          determinant,
        (first.normal[0] * secondAmount - firstAmount * second.normal[0]) /
          determinant,
      ]
    }
  }
  const result: Vec2 = [
    requested[0] + correction[0],
    requested[1] + correction[1],
  ]
  return Number.isFinite(result[0]) && Number.isFinite(result[1])
    ? result
    : requested
}

/** How near a shank a side is to touch it, in millimetres: moves are rounded to a micrometre. */
const TOUCHING = 0.002
/** How much of a side's normal is along an axis for a move along it to bring the side to a shank. */
const FACING = 0.01

/**
 * The displacement along the free axes (`mask`, X and Y) that rests a stock against a screw's
 * shank, and that screw. Null when none is near enough, or when the axes left out keep the stock
 * from touching it: the move is then the one asked for.
 */
export function restOnStop(
  corners: readonly Vec2[],
  delta: Vec2,
  stops: readonly StockStop[],
  snapDistance: number,
  mask: readonly boolean[]
): { readonly delta: Vec2; readonly stop: StockStop } | null {
  const corrected = snapStockToStops(corners, delta, stops, snapDistance)
  const rested: Vec2 = [
    mask[0] ? toMicrometre(corrected[0]) : delta[0],
    mask[1] ? toMicrometre(corrected[1]) : delta[1],
  ]
  const touched = sidesNearStops(corners, rested, stops, TOUCHING).find(
    ({ normal }) =>
      normal.some((part, axis) => mask[axis] && Math.abs(part) > FACING)
  )
  return touched ? { delta: rested, stop: touched.stop } : null
}
