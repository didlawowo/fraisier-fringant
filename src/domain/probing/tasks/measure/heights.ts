/**
 * What the touched heights say of a piece's top, and an oblique projection for drawing it.
 * This module is pure: it only reads a report and never changes the workspace.
 */
import type { Vec2 } from "../../../geometry/frame"
import { rectCorners } from "../../../geometry/rect"
import type { Estimate } from "./estimate"
import type { PieceReport, Slope } from "./report"
import type { Piece } from "./walls"

/** The largest highest-to-lowest difference still called flat, mm. */
export const FLAT_RANGE = 0.15
/** The largest distance from a common plane still called a tilt, mm. */
export const PLANE_TOLERANCE = 0.05
/** Guard the decimal thresholds against floating-point representation error. */
const THRESHOLD_EPSILON = 1e-9
export const MIN_HEIGHT_MAGNIFICATION = 1
export const MAX_HEIGHT_MAGNIFICATION = 120
export const DEFAULT_HEIGHT_MAGNIFICATION = 40

export type HeightStatus = "insufficient" | "flat" | "tilted" | "irregular"

/** The high side, or the high corner when both bed axes count. */
export type HeightSide =
  | "left"
  | "right"
  | "front"
  | "back"
  | "left-front"
  | "left-back"
  | "right-front"
  | "right-back"

export type HeightAnalysis = {
  readonly status: HeightStatus
  /** Highest minus lowest touched height, mm. */
  readonly range: number
  /** The high side or corner of a tilted top. */
  readonly side: HeightSide | null
  /** The highest-to-lowest difference of a tilted top, mm. */
  readonly difference: number | null
}

export type HeightReport = Pick<PieceReport, "top" | "slope">

/** Which way the top rises, with a direction counted at half the other one's slope. */
export function highestSide(slope: Pick<Slope, "x" | "y">): HeightSide | null {
  const x = Math.abs(slope.x)
  const y = Math.abs(slope.y)
  if (x === 0 && y === 0) return null
  const xCounts = x >= y / 2
  const yCounts = y >= x / 2
  if (xCounts && yCounts) {
    const horizontal = slope.x > 0 ? "right" : "left"
    const vertical = slope.y > 0 ? "back" : "front"
    return `${horizontal}-${vertical}` as HeightSide
  }
  if (xCounts) return slope.x > 0 ? "right" : "left"
  if (yCounts) return slope.y > 0 ? "back" : "front"
  return null
}

/** Classify a report without changing it or doing any machine work. */
export function classifyHeights(report: HeightReport): HeightAnalysis {
  const { top, slope } = report
  if (!top)
    return { status: "insufficient", range: 0, side: null, difference: null }
  const range = top.highest - top.lowest
  if (
    top.points < 4 ||
    top.touches.length < 4 ||
    !slope ||
    top.flatness === null
  )
    return { status: "insufficient", range, side: null, difference: null }
  if (range <= FLAT_RANGE + THRESHOLD_EPSILON)
    return { status: "flat", range, side: null, difference: null }
  if (top.flatness > PLANE_TOLERANCE + THRESHOLD_EPSILON)
    return { status: "irregular", range, side: null, difference: null }
  return {
    status: "tilted",
    range,
    side: highestSide(slope),
    difference: range,
  }
}

export type HeightTouch = Piece["tops"][number]

export type ProjectedHeight = {
  readonly touch: HeightTouch
  /** The point on the raised top, in SVG coordinates. */
  readonly point: Vec2
  /** The same bed position on the lowest plane, in SVG coordinates. */
  readonly base: Vec2
  /** The height read by the probe, mm. */
  readonly height: number
  /** Height above the lowest touch, mm. */
  readonly relative: number
}

/** Seen from the front and above; Y goes towards the back, while the drawing's Y goes down. */
const oblique = ([x, y]: Vec2, raised = 0): Vec2 => [
  x - y * 0.35,
  -y * 0.5 - raised,
]

const magnified = (magnification: number) =>
  Number.isFinite(magnification)
    ? Math.min(
        MAX_HEIGHT_MAGNIFICATION,
        Math.max(MIN_HEIGHT_MAGNIFICATION, magnification)
      )
    : DEFAULT_HEIGHT_MAGNIFICATION

/**
 * Project touches obliquely, with Z vertical and magnified about the lowest touch.
 * X and Y stay in millimetres; only the relief is magnified.
 */
export function projectHeights(
  touches: readonly HeightTouch[],
  magnification: number = DEFAULT_HEIGHT_MAGNIFICATION
): ProjectedHeight[] {
  const factor = magnified(magnification)
  const lowest = touches.length ? Math.min(...touches.map(({ z }) => z)) : 0
  return touches.map((touch) => {
    const relative = touch.z - lowest
    return {
      touch,
      point: oblique(touch.at, relative * factor),
      base: oblique(touch.at),
      height: touch.z,
      relative,
    }
  })
}

export type ProjectedOutline = {
  /** The piece's corners at the height of the lowest touch, in order around it. */
  readonly base: readonly Vec2[]
  /** The same corners on the plane through the touches; null when no slope is known. */
  readonly top: readonly Vec2[] | null
}

/** The measured piece's outline, level and as its top leans, drawn as `projectHeights` draws. */
export function projectOutline(
  { top, slope, estimate }: HeightReport & { readonly estimate: Estimate },
  magnification: number = DEFAULT_HEIGHT_MAGNIFICATION
): ProjectedOutline {
  const { centre, corner, width, depth, turn } = estimate
  const angle = ((turn ?? 0) * Math.PI) / 180
  const corners = rectCorners({
    min: corner,
    max: [corner[0] + width.value, corner[1] + depth.value],
  }).map(([x, y]): Vec2 => {
    const [dx, dy] = [x - centre[0], y - centre[1]]
    return [
      centre[0] + dx * Math.cos(angle) - dy * Math.sin(angle),
      centre[1] + dx * Math.sin(angle) + dy * Math.cos(angle),
    ]
  })
  const base = corners.map((point) => oblique(point))
  if (!top || !slope) return { base, top: null }
  const factor = magnified(magnification)
  const count = top.touches.length
  // The plane that fits the touches best goes through their middle, at their mean height.
  const middleX = top.touches.reduce((sum, { at }) => sum + at[0], 0) / count
  const middleY = top.touches.reduce((sum, { at }) => sum + at[1], 0) / count
  return {
    base,
    top: corners.map((point) => {
      const z =
        top.mean +
        slope.x * (point[0] - middleX) +
        slope.y * (point[1] - middleY)
      return oblique(point, (z - top.lowest) * factor)
    }),
  }
}

/** Labels centred over points, each raised until it covers none of those already placed. */
export function labelPlaces(
  points: readonly Vec2[],
  width: number,
  height: number
): Vec2[] {
  // Filled out of order: Object.values skips the places still empty.
  const placed: Vec2[] = []
  const order = points.map((_, index) => index)
  order.sort((a, b) => points[b][1] - points[a][1])
  for (const index of order) {
    const [x] = points[index]
    let y = points[index][1]
    const covers = () =>
      Object.values(placed).find(
        ([atX, atY]) => Math.abs(atX - x) < width && Math.abs(atY - y) < height
      )
    for (let other = covers(); other; other = covers())
      y = other[1] - 1.01 * height
    placed[index] = [x, y]
  }
  return placed
}
