import type { XY, XYZ } from "../geometry/frame"
import { EPSILON } from "../geometry/millimetres"
import { COORDINATE_LIMIT, fail, ok } from "../primitives"
import type { Result } from "../primitives"

type Point = XY<"work">
type Position = XYZ<"work">

export type ContourShape =
  | { readonly kind: "circle"; readonly center: Point; readonly radius: number }
  | {
      readonly kind: "rectangle"
      readonly min: Point
      readonly max: Point
      readonly cornerRadius?: number
    }

export type ContourInput = {
  readonly shape: ContourShape
  readonly keep: "inside" | "outside"
  readonly toolDiameter: number
  readonly topZ: number
  readonly thickness: number
  readonly overcut: number
  readonly depthPerPass: number
  readonly safeZ: number
  readonly cutFeed: number
  readonly plungeFeed: number
  readonly tabs: {
    readonly count: number
    readonly width: number
    readonly height: number
  }
}

export type ContourError =
  | "invalid-dimension"
  | "tool-too-large"
  | "inner-corner-too-small"
  | "tab-too-high"
  | "tabs-overlap"
  | "unsafe-z"
  | "limit-exceeded"

type Endpoints = { readonly from: Position; readonly to: Position }
export type ContourMove = Endpoints &
  (
    | { readonly kind: "rapid" }
    | { readonly kind: "line"; readonly feed: number }
    | {
        readonly kind: "arc"
        readonly center: Point
        readonly clockwise: boolean
        readonly feed: number
      }
  )

/** Distances along the compensated contour from start, in its cutting direction. */
export type TabZone = {
  readonly start: number
  readonly end: number
  /** The following gap begins with a sloping re-entry, ending here. */
  readonly rampEnd: number
  readonly topZ: number
}

export type ContourPlan = {
  /** The caller must position the tool here at safe Z before executing the moves. */
  readonly start: Position
  readonly moves: readonly ContourMove[]
  readonly reachedZ: number
  readonly passDepths: readonly number[]
  readonly perimeter: number
  readonly tabs: readonly TabZone[]
}

const MAX_PASSES = 1000
const MAX_MOVES = 100_000
/** The rapid descent stops this far above the stock, whose measured top is never exact. */
const APPROACH = 1
/** The steepest descent into the stock: 10 degrees. */
const MAX_SLOPE = Math.tan((10 * Math.PI) / 180)
/** Between close tabs, the steepest way back down before the tabs are refused: 20 degrees. */
const MAX_TAB_SLOPE = Math.tan((20 * Math.PI) / 180)

type Edge = {
  readonly from: Point
  readonly to: Point
  readonly length: number
  /** Corresponding length on the desired, uncompensated shape. */
  readonly shapeLength: number
  readonly center?: Point
}

function line(from: Point, to: Point, shapeLength: number): Edge {
  return {
    from,
    to,
    length: Math.hypot(to[0] - from[0], to[1] - from[1]),
    shapeLength,
  }
}

function quarter(
  from: Point,
  to: Point,
  center: Point,
  radius: number,
  shapeRadius: number
): Edge {
  return {
    from,
    to,
    center,
    length: (Math.PI / 2) * radius,
    shapeLength: (Math.PI / 2) * shapeRadius,
  }
}

/** Build the parallel curve analytically, counterclockwise, before choosing the cut direction. */
function contourEdges(
  shape: ContourShape,
  offset: number
): Result<Edge[], ContourError> {
  if (shape.kind === "circle") {
    const { center, radius } = shape
    if (!positive(radius)) return fail("invalid-dimension")
    const r = radius + offset
    if (r <= 0) return fail("tool-too-large")
    const [x, y] = center
    const points: Point[] = [
      [x + r, y],
      [x, y + r],
      [x - r, y],
      [x, y - r],
    ]
    return ok(
      points.map((point, index) =>
        quarter(point, points[(index + 1) % 4], center, r, radius)
      )
    )
  }
  const {
    min: [x0, y0],
    max: [x1, y1],
    cornerRadius = 0,
  } = shape
  const w = x1 - x0
  const h = y1 - y0
  if (
    !positive(w) ||
    !positive(h) ||
    !nonnegative(cornerRadius) ||
    cornerRadius > Math.min(w, h) / 2
  )
    return fail("invalid-dimension")
  if (Math.min(w, h) + 2 * offset <= 0) return fail("tool-too-large")
  const r = cornerRadius + offset
  if (r < 0) return fail("inner-corner-too-small")

  const a: Point = [x0 + cornerRadius, y0 + cornerRadius]
  const b: Point = [x1 - cornerRadius, y0 + cornerRadius]
  const c: Point = [x1 - cornerRadius, y1 - cornerRadius]
  const d: Point = [x0 + cornerRadius, y1 - cornerRadius]
  const p: Point[] = [
    [a[0], y0 - offset],
    [b[0], y0 - offset],
    [x1 + offset, b[1]],
    [x1 + offset, c[1]],
    [c[0], y1 + offset],
    [d[0], y1 + offset],
    [x0 - offset, d[1]],
    [x0 - offset, a[1]],
  ]
  return ok([
    line(p[0], p[1], w - 2 * cornerRadius),
    quarter(p[1], p[2], b, r, cornerRadius),
    line(p[2], p[3], h - 2 * cornerRadius),
    quarter(p[3], p[4], c, r, cornerRadius),
    line(p[4], p[5], w - 2 * cornerRadius),
    quarter(p[5], p[6], d, r, cornerRadius),
    line(p[6], p[7], h - 2 * cornerRadius),
    quarter(p[7], p[0], a, r, cornerRadius),
  ])
}

const positive = (value: number) => Number.isFinite(value) && value > 0
const nonnegative = (value: number) => Number.isFinite(value) && value >= 0
const coordinate = (value: number) =>
  Number.isFinite(value) && Math.abs(value) <= COORDINATE_LIMIT
const validPoint = (point: Point) => point.every(coordinate)

function inputError(input: ContourInput): ContourError | null {
  const {
    shape,
    toolDiameter,
    topZ,
    thickness,
    overcut,
    depthPerPass,
    safeZ,
    cutFeed,
    plungeFeed,
    tabs,
  } = input
  if (
    ![toolDiameter, thickness, depthPerPass, cutFeed, plungeFeed].every(
      positive
    ) ||
    !positive(toolDiameter / 2) ||
    !nonnegative(overcut) ||
    !coordinate(topZ) ||
    !coordinate(safeZ) ||
    !Number.isSafeInteger(tabs.count) ||
    tabs.count < 0 ||
    !nonnegative(tabs.width) ||
    !nonnegative(tabs.height) ||
    (tabs.count > 0 && (!positive(tabs.width) || !positive(tabs.height)))
  ) {
    return "invalid-dimension"
  }
  if (
    shape.kind === "circle"
      ? !validPoint(shape.center)
      : !validPoint(shape.min) || !validPoint(shape.max)
  ) {
    return "invalid-dimension"
  }
  if (tabs.height > thickness) return "tab-too-high"
  if (safeZ < topZ) return "unsafe-z"
  return null
}

type Span = Edge & { readonly start: number; readonly end: number }

function spansOf(edges: readonly Edge[]): Span[] {
  let distance = 0
  return edges.map((edge) => {
    const start = distance
    distance += edge.length
    return { ...edge, start, end: distance }
  })
}

/** Map arclength on the nominal boundary to arclength on its offset. */
function offsetDistance(spans: readonly Span[], distance: number): number {
  let remaining = distance
  for (const span of spans) {
    if (span.shapeLength === 0) continue
    if (remaining <= span.shapeLength) {
      return span.start + (remaining / span.shapeLength) * span.length
    }
    remaining -= span.shapeLength
  }
  return spans[spans.length - 1].end
}

type Gap = { readonly start: number; readonly end: number }

function tabLayout(
  spans: readonly Span[],
  perimeter: number,
  input: ContourInput,
  tabTop: number,
  reachedZ: number
): Result<{ origin: number; zones: TabZone[] }, ContourError> {
  const { count, width } = input.tabs
  if (count === 0) return ok({ origin: 0, zones: [] })
  const shapePerimeter = spans.reduce((sum, span) => sum + span.shapeLength, 0)
  const spacing = shapePerimeter / count
  if (width >= spacing || width + input.toolDiameter >= perimeter / count) {
    return fail("tabs-overlap")
  }
  if (count > MAX_MOVES) return fail("limit-exceeded")
  const gaps: Gap[] = []
  for (let i = 0; i < count; i++) {
    const center = spacing * (i + 0.5)
    const lo = offsetDistance(spans, center - width / 2)
    const hi = offsetDistance(spans, center + width / 2)
    // Preserve the requested width on the nominal contour, even where an exterior offset
    // lengthens it. Also reserve at least width + tool diameter on the actual toolpath.
    const extra = (input.toolDiameter + Math.max(0, width - (hi - lo))) / 2
    gaps.push({ start: lo - extra, end: hi + extra })
  }
  const first = gaps[0]
  const last = gaps[gaps.length - 1]
  const seam = first.start + perimeter - last.end
  if (seam <= EPSILON) return fail("tabs-overlap")
  // Start halfway between the last and first tab, outside the re-entry ramps.
  const wrapped = (((last.end + seam / 2) % perimeter) + perimeter) % perimeter
  const origin =
    Math.min(wrapped, perimeter - wrapped) < Number.EPSILON * perimeter * 8
      ? 0
      : wrapped
  const rampLength = (tabTop - reachedZ) / MAX_SLOPE
  const zones: TabZone[] = []
  for (let i = 0; i < gaps.length; i++) {
    const gap = gaps[i]
    const nextStart =
      i + 1 < gaps.length ? gaps[i + 1].start : first.start + perimeter
    const free = nextStart - gap.end
    if (free <= EPSILON || tabTop - reachedZ > (free / 2) * MAX_TAB_SLOPE)
      return fail("tabs-overlap")
    const start = (((gap.start - origin) % perimeter) + perimeter) % perimeter
    const end = start + (gap.end - gap.start)
    // The slope back down leaves stock beside the tab: no longer than it needs, and at most
    // half of the gap. Earlier passes have already cleared most of what it crosses.
    const rampEnd = end + Math.min(rampLength, free / 2)
    zones.push({ start, end, rampEnd, topZ: tabTop })
  }
  return ok({ origin, zones })
}

/** Split lines and quarter arcs analytically; no chords replace curved parts of the contour. */
function pointAt(span: Span, distance: number, clockwise: boolean): Point {
  if (distance <= span.start) return span.from
  if (distance >= span.end) return span.to
  const t = (distance - span.start) / span.length
  if (!span.center) {
    return [
      span.from[0] + (span.to[0] - span.from[0]) * t,
      span.from[1] + (span.to[1] - span.from[1]) * t,
    ]
  }
  const [x, y] = span.center
  const dx = span.from[0] - x
  const dy = span.from[1] - y
  const angle = Math.atan2(dy, dx) + (clockwise ? -1 : 1) * (Math.PI / 2) * t
  const r = Math.hypot(dx, dy)
  return [x + r * Math.cos(angle), y + r * Math.sin(angle)]
}

type Slice = {
  readonly start: number
  readonly end: number
  readonly from: Point
  readonly to: Point
  readonly center?: Point
  readonly tab?: TabZone
}

/** Walk the rotated contour once, splitting at geometry joins and each tab transition. */
function slicesOf(
  spans: readonly Span[],
  perimeter: number,
  origin: number,
  zones: readonly TabZone[],
  clockwise: boolean
): Slice[] {
  const spansFromOrigin = [
    ...spans,
    ...spans.map((span) => ({
      ...span,
      start: span.start + perimeter,
      end: span.end + perimeter,
    })),
  ]
  const slices: Slice[] = []
  let zoneIndex = 0
  const tolerance = Number.EPSILON * perimeter * 8
  for (const span of spansFromOrigin) {
    const start = Math.max(0, span.start - origin)
    const end = Math.min(perimeter, span.end - origin)
    if (end <= start) continue
    let at = start
    while (at < end) {
      const zone = zones.at(zoneIndex)
      if (zone && at >= zone.rampEnd - tolerance) {
        zoneIndex++
        continue
      }
      let next = end
      let tab: TabZone | undefined
      if (zone) {
        if (at < zone.start - tolerance) next = Math.min(end, zone.start)
        else if (at < zone.end - tolerance) {
          next = Math.min(end, zone.end)
          tab = zone
        } else {
          next = Math.min(end, zone.rampEnd)
          tab = zone
        }
      }
      if (end - next <= tolerance) next = end
      slices.push({
        start: at,
        end: next,
        from:
          at === span.start - origin
            ? span.from
            : pointAt(span, at + origin, clockwise),
        to:
          next === span.end - origin
            ? span.to
            : pointAt(span, next + origin, clockwise),
        center: span.center,
        tab,
      })
      at = next
    }
  }
  const last = slices.at(-1)
  if (last) slices[slices.length - 1] = { ...last, to: slices[0].from }
  return slices
}

const atZ = (point: Point, z: number): Position => [point[0], point[1], z]

/** Pure contour planner. The only depth-changing entry moves in the stock run along the contour. */
export function planContour(
  input: ContourInput
): Result<ContourPlan, ContourError> {
  const error = inputError(input)
  if (error) return fail(error)
  const { topZ, thickness, overcut, depthPerPass, safeZ, cutFeed, plungeFeed } =
    input
  const bottom = topZ - thickness
  const reachedZ = bottom - overcut
  const tabTop = bottom + input.tabs.height
  const depth = thickness + overcut
  const passCount = Math.max(1, Math.ceil(depth / depthPerPass))
  if (
    !coordinate(reachedZ) ||
    bottom >= topZ ||
    (overcut > 0 && reachedZ >= bottom)
  ) {
    return fail("invalid-dimension")
  }
  if (!Number.isFinite(passCount) || passCount > MAX_PASSES)
    return fail("limit-exceeded")
  const clockwise = input.keep === "inside"
  const offset = ((clockwise ? 1 : -1) * input.toolDiameter) / 2
  const geometry = contourEdges(input.shape, offset)
  if (!geometry.ok) return geometry
  const edges = clockwise
    ? [...geometry.value]
        .reverse()
        .map((edge) => ({ ...edge, from: edge.to, to: edge.from }))
    : geometry.value
  if (
    edges.some(
      (edge) =>
        !validPoint(edge.from) ||
        !validPoint(edge.to) ||
        !nonnegative(edge.length) ||
        (edge.length > 0 &&
          edge.from[0] === edge.to[0] &&
          edge.from[1] === edge.to[1])
    )
  ) {
    return fail("invalid-dimension")
  }
  const spans = spansOf(edges)
  const perimeter = spans[spans.length - 1].end
  if (!positive(perimeter)) return fail("invalid-dimension")
  const layout = tabLayout(spans, perimeter, input, tabTop, reachedZ)
  if (!layout.ok) return layout
  const { origin, zones } = layout.value
  // The ramp starts above the stock, so that a top higher than measured is met on the slope.
  const approachZ = Math.min(safeZ, topZ + APPROACH)
  // A short contour takes several laps to reach the pass depth without a steep descent.
  const entryLaps = (drop: number) =>
    Math.max(1, Math.ceil(drop / (perimeter * MAX_SLOPE) - EPSILON))
  const laps =
    passCount *
    (entryLaps(approachZ - topZ + Math.min(depth, depthPerPass)) + 1)
  // Bound allocation and traversal even before splitting a contour with many tabs.
  if (laps * (edges.length + zones.length * 3) > MAX_MOVES) {
    return fail("limit-exceeded")
  }
  const slices = slicesOf(spans, perimeter, origin, zones, clockwise)
  if (laps * (slices.length + zones.length) + 2 > MAX_MOVES) {
    return fail("limit-exceeded")
  }
  if (
    slices.length === 0 ||
    slices.some((slice, index) => {
      const from = index === 0 ? slice.from : slices[index - 1].to
      return from[0] === slice.to[0] && from[1] === slice.to[1]
    })
  )
    return fail("invalid-dimension")
  const start = atZ(slices[0].from, safeZ)
  let current = start
  const moves: ContourMove[] = []
  const passDepths: number[] = []
  if (safeZ > approachZ) {
    const to = atZ(slices[0].from, approachZ)
    moves.push({ kind: "rapid", from: current, to })
    current = to
  }
  let previous = approachZ
  for (let pass = 1; pass <= passCount; pass++) {
    const target =
      pass === passCount
        ? reachedZ
        : Math.max(reachedZ, topZ - pass * depthPerPass)
    if (target >= previous) return fail("invalid-dimension")
    passDepths.push(target)
    // First a ramp of complete laps, then a complete finishing lap at the pass depth (except tabs).
    const entry = entryLaps(previous - target)
    for (let lap = 0; lap <= entry; lap++) {
      const base = (distance: number) => {
        const done = (lap + distance / perimeter) / entry
        if (done >= 1) return target
        return previous + (target - previous) * done
      }
      for (const slice of slices) {
        const { tab } = slice
        const heightAt = (distance: number) => {
          const z = base(distance)
          if (!tab || target >= tab.topZ) return z
          if (slice.start < tab.end) return Math.max(z, tab.topZ)
          if (tab.rampEnd - distance <= EPSILON) return z
          const t = (distance - tab.end) / (tab.rampEnd - tab.end)
          return Math.max(z, tab.topZ + (base(tab.rampEnd) - tab.topZ) * t)
        }
        const begin = heightAt(slice.start)
        if (begin > current[2]) {
          const to: Position = [current[0], current[1], begin]
          moves.push({ kind: "line", from: current, to, feed: plungeFeed })
          current = to
        }
        const to = atZ(slice.to, heightAt(slice.end))
        const feed =
          to[2] < current[2] ? Math.min(cutFeed, plungeFeed) : cutFeed
        if (slice.center) {
          moves.push({
            kind: "arc",
            from: current,
            to,
            center: slice.center,
            clockwise,
            feed,
          })
        } else {
          moves.push({ kind: "line", from: current, to, feed })
        }
        current = to
      }
    }
    previous = target
    if (target === reachedZ) break
  }
  moves.push({
    kind: "rapid",
    from: current,
    to: [current[0], current[1], safeZ],
  })
  return ok({ start, moves, reachedZ, passDepths, perimeter, tabs: zones })
}
