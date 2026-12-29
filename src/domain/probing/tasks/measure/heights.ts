/**
 * What the touched heights say of a piece's top, and an oblique projection for drawing it.
 * This module is pure: it only reads a report and never changes the workspace.
 */
import type { Vec2 } from "../../../geometry/frame"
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

/**
 * Project touches obliquely, with Z vertical and magnified about the lowest touch.
 * X and Y stay in millimetres; only the relief is magnified.
 */
export function projectHeights(
  touches: readonly HeightTouch[],
  magnification: number = DEFAULT_HEIGHT_MAGNIFICATION
): ProjectedHeight[] {
  const factor = Number.isFinite(magnification)
    ? Math.min(
        MAX_HEIGHT_MAGNIFICATION,
        Math.max(MIN_HEIGHT_MAGNIFICATION, magnification)
      )
    : DEFAULT_HEIGHT_MAGNIFICATION
  const lowest = touches.length ? Math.min(...touches.map(({ z }) => z)) : 0
  return touches.map((touch) => {
    const [x, y] = touch.at
    // Y goes towards the back; the drawing's Y goes down.
    const base: Vec2 = [x - y * 0.35, -y * 0.5]
    const relative = touch.z - lowest
    return {
      touch,
      point: [base[0], base[1] - relative * factor],
      base,
      height: touch.z,
      relative,
    }
  })
}
