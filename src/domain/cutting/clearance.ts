import type { ContourMove, ContourPlan, ContourShape } from "./contour"
import type { Vec2, XYZ } from "../geometry/frame"
import { gapBetween } from "../geometry/convex"
import { EPSILON } from "../geometry/millimetres"
import { boundsOf } from "../geometry/rect"
import { solidOutline } from "../fixtures/solids"
import type { Solid } from "../fixtures/solids"
import { COORDINATE_LIMIT } from "../primitives"

type Position = XYZ<"work">
type Polygon = readonly Vec2[]
type NamedArea = { readonly name: string; readonly outline: Polygon }
type Obstacle = Solid & { readonly kind: "clamp" | "screw" | "other" }

export type ContourClearanceInput = {
  readonly plan: ContourPlan
  readonly shape: ContourShape
  readonly keep: "inside" | "outside"
  readonly tool: {
    readonly diameter: number
    readonly stickout: number
    readonly holderDiameter: number
  }
  readonly stock: {
    readonly outline: Polygon
    readonly bottomZ: number
    readonly topZ: number
    readonly cutouts: readonly Polygon[]
  }
  readonly obstacles: readonly Obstacle[]
  readonly clampContacts: readonly NamedArea[]
  readonly otherCuts: readonly NamedArea[]
  readonly margin: number
}

export type ClearanceCode =
  | "outside-stock"
  | "over-cutout"
  | "hits-clamp"
  | "hits-screw"
  | "hits-obstacle"
  | "holder-hits"
  | "touches-other-cut"
  | "stock-not-held"
  | "loose-part"
  | "invalid-input"

export type ClearanceProblem = {
  readonly code: ClearanceCode
  readonly severity: "error" | "warning"
  readonly name?: string
  readonly at?: Position
  readonly gap?: number
}

const ARC_ERROR = 0.01
const MAX_ARC_SEGMENTS = 2048
const TAU = 2 * Math.PI
const coordinate = (n: number) =>
  Number.isFinite(n) && Math.abs(n) <= COORDINATE_LIMIT
const positive = (n: number) => Number.isFinite(n) && n > EPSILON
const validXY = (p: readonly number[]) => p.length === 2 && p.every(coordinate)
const validXYZ = (p: readonly number[]) => p.length === 3 && p.every(coordinate)
const xy = (p: Position): Vec2 => [p[0], p[1]]
const distance = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1])
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const mix = (a: Vec2, b: Vec2, t: number): Vec2 => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
]
const interpolate = (a: Position, b: Position, t: number): Position => [
  lerp(a[0], b[0], t),
  lerp(a[1], b[1], t),
  lerp(a[2], b[2], t),
]

function signedArea(poly: Polygon): number {
  const [x, y] = poly[0]
  return (
    poly.reduce((sum, a, i) => {
      const b = poly[(i + 1) % poly.length]
      return sum + (a[0] - x) * (b[1] - y) - (a[1] - y) * (b[0] - x)
    }, 0) / 2
  )
}

// Signed perpendicular distance from the oriented edge, positive on its left.
function edgeGap(a: Vec2, b: Vec2, p: Vec2): number {
  return (
    ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) /
    distance(a, b)
  )
}

function ccw(poly: Polygon): Polygon {
  return signedArea(poly) > 0 ? poly : [...poly].reverse()
}

function validPolygon(poly: Polygon): boolean {
  if (
    poly.length < 3 ||
    poly.length > 1024 ||
    !poly.every(validXY) ||
    Math.abs(signedArea(poly)) <= EPSILON * EPSILON
  )
    return false
  const p = ccw(poly)
  return p.every((a, i) => {
    const b = p[(i + 1) % p.length]
    return (
      distance(a, b) > EPSILON && p.every((v) => edgeGap(a, b, v) >= -EPSILON)
    )
  })
}

function insideGap(poly: Polygon, p: Vec2): number {
  return poly.reduce(
    (gap, a, i) => Math.min(gap, edgeGap(a, poly[(i + 1) % poly.length], p)),
    Infinity
  )
}

function validShape(shape: ContourShape): boolean {
  if (shape.kind === "circle")
    return (
      validXY(shape.center) &&
      coordinate(shape.radius) &&
      positive(shape.radius)
    )
  const r = shape.cornerRadius ?? 0
  return (
    ["circle", "rectangle"].includes(shape.kind) &&
    validXY(shape.min) &&
    validXY(shape.max) &&
    positive(shape.max[0] - shape.min[0]) &&
    positive(shape.max[1] - shape.min[1]) &&
    coordinate(r) &&
    r >= 0 &&
    r <= Math.min(shape.max[0] - shape.min[0], shape.max[1] - shape.min[1]) / 2
  )
}

function validInput(input: ContourClearanceInput): boolean {
  const { plan, shape, stock, tool, margin } = input
  return (
    validShape(shape) &&
    ["inside", "outside"].includes(input.keep) &&
    [tool.diameter, tool.stickout, tool.holderDiameter, margin].every(
      (value) => coordinate(value) && positive(value)
    ) &&
    coordinate(stock.bottomZ) &&
    coordinate(stock.topZ) &&
    stock.topZ - stock.bottomZ > EPSILON &&
    validPolygon(stock.outline) &&
    stock.cutouts.every(validPolygon) &&
    input.otherCuts.every((area) => validPolygon(area.outline)) &&
    input.clampContacts.every((area) => validPolygon(area.outline)) &&
    input.obstacles.every(
      (solid) =>
        ["clamp", "screw", "other"].includes(solid.kind) &&
        validXYZ(solid.min) &&
        validXYZ(solid.max) &&
        solid.min.every((v, i) => solid.max[i] - v > EPSILON) &&
        validPolygon(solidOutline(solid))
    ) &&
    validXYZ(plan.start) &&
    coordinate(plan.reachedZ) &&
    positive(plan.perimeter) &&
    plan.passDepths.every(coordinate) &&
    plan.tabs.every(
      (tab) =>
        Number.isFinite(tab.start) &&
        Number.isFinite(tab.end) &&
        Number.isFinite(tab.rampEnd) &&
        coordinate(tab.topZ) &&
        tab.start >= 0 &&
        tab.end > tab.start &&
        tab.rampEnd >= tab.end &&
        tab.rampEnd <= plan.perimeter + EPSILON
    ) &&
    plan.moves.every(
      (move) =>
        validXYZ(move.from) &&
        validXYZ(move.to) &&
        ["rapid", "line", "arc"].includes(move.kind) &&
        (move.kind === "rapid" ||
          (positive(move.feed) &&
            (move.kind === "line" || validXY(move.center))))
    )
  )
}

type Sweep = {
  readonly from: Position
  readonly to: Position
  readonly error: number
  readonly at: (t: number) => Position
}

function straight(from: Position, to: Position): Sweep {
  return { from, to, error: 0, at: (t) => interpolate(from, to, t) }
}

function* sweeps(move: ContourMove): Generator<Sweep | null> {
  if (move.kind !== "arc") {
    yield straight(move.from, move.to)
    return
  }
  const { from, to, center } = move
  const radius = distance(xy(from), center)
  const mismatch = Math.abs(radius - distance(xy(to), center))
  if (radius <= EPSILON || mismatch > EPSILON) {
    yield null
    return
  }
  const a = Math.atan2(from[1] - center[1], from[0] - center[0])
  const b = Math.atan2(to[1] - center[1], to[0] - center[0])
  const direction = move.clockwise ? -1 : 1
  const wrapped = (((direction * (b - a)) % TAU) + TAU) % TAU
  const angle = wrapped === 0 ? TAU : wrapped
  // Sagitta = 2r sin²(angle/4); the inverse avoids cancellation on large arcs.
  const step = Math.min(
    Math.PI,
    4 * Math.asin(Math.min(1, Math.sqrt((ARC_ERROR - EPSILON) / (2 * radius))))
  )
  const count = Math.ceil(angle / step)
  if (count > MAX_ARC_SEGMENTS) {
    yield null
    return
  }
  const error = 2 * radius * Math.sin(angle / (4 * count)) ** 2 + mismatch
  const at = (t: number): Position => {
    if (t === 0) return from
    if (t === 1) return to
    const theta = a + direction * angle * t
    return [
      center[0] + radius * Math.cos(theta),
      center[1] + radius * Math.sin(theta),
      lerp(from[2], to[2], t),
    ]
  }
  for (let i = 0; i < count; i++) {
    yield {
      from: at(i / count),
      to: at((i + 1) / count),
      error,
      at: (t) => at((i + t) / count),
    }
  }
}

type Interval = readonly [number, number]

// Keep only the part of a chord where the moving cylinder can reach the Z slab.
function atHeights(sweep: Sweep, min: number, max: number): Interval | null {
  const z = sweep.from[2]
  const dz = sweep.to[2] - z
  if (dz === 0) return z >= min && z <= max ? [0, 1] : null
  const a = (min - z) / dz
  const b = (max - z) / dz
  const start = Math.max(0, Math.min(a, b))
  const end = Math.min(1, Math.max(a, b))
  return start <= end ? [start, end] : null
}

function projection(a: Vec2, b: Vec2, p: Vec2): number {
  const dx = b[0] - a[0]
  const dy = b[1] - a[1]
  const length2 = dx * dx + dy * dy
  if (length2 === 0) return 0
  return Math.max(
    0,
    Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / length2)
  )
}

// Clip by every convex half-plane, including equality.
function insideInterval(poly: Polygon, a: Vec2, b: Vec2): Interval | null {
  let lo = 0
  let hi = 1
  for (let i = 0; i < poly.length; i++) {
    const start = edgeGap(poly[i], poly[(i + 1) % poly.length], a)
    const end = edgeGap(poly[i], poly[(i + 1) % poly.length], b)
    if (start < 0 && end < 0) return null
    if (start < 0) lo = Math.max(lo, start / (start - end))
    if (end < 0) hi = Math.min(hi, start / (start - end))
    if (lo > hi) return null
  }
  return [lo, hi]
}

type Closest = { readonly t: number; readonly gap: number }

/** Closest XY approach of the whole segment, not just its endpoints. */
function closest(poly: Polygon, a: Vec2, b: Vec2): Closest {
  const inside = insideInterval(poly, a, b)
  if (inside) {
    const t = (inside[0] + inside[1]) / 2
    return { t, gap: Math.min(0, -insideGap(poly, mix(a, b, t))) }
  }
  let best: Closest = { t: 0, gap: Infinity }
  const consider = (t: number, p: Vec2) => {
    const gap = distance(mix(a, b, t), p)
    if (gap < best.gap) best = { t, gap }
  }
  for (let i = 0; i < poly.length; i++) {
    const v = poly[i]
    const w = poly[(i + 1) % poly.length]
    consider(projection(a, b, v), v)
    for (const [t, p] of [
      [0, a],
      [1, b],
    ] as const)
      consider(t, mix(v, w, projection(v, w, p)))
  }
  return best
}

/** Signed gap from a point to a convex obstacle, including distances around its corners. */
export function obstaclePointGap(outline: Polygon, point: Vec2): number {
  const gap = closest(ccw(outline), point, point).gap
  if (Number.isFinite(gap)) return gap
  // A fixture model may have a zero-width footprint. Fall back to its conservative
  // bounding box instead of allowing an indeterminate distance to miss a collision.
  const extent = boundsOf(outline)!
  return Math.hypot(
    Math.max(0, extent.min[0] - point[0], point[0] - extent.max[0]),
    Math.max(0, extent.min[1] - point[1], point[1] - extent.max[1])
  )
}

function shapeGap(shape: ContourShape, p: Vec2): number {
  if (shape.kind === "circle") return distance(shape.center, p) - shape.radius
  const r = shape.cornerRadius ?? 0
  const dx = Math.max(shape.min[0] + r - p[0], p[0] - shape.max[0] + r)
  const dy = Math.max(shape.min[1] + r - p[1], p[1] - shape.max[1] + r)
  return (
    Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) +
    Math.min(Math.max(dx, dy), 0) -
    r
  )
}

// Intersect the contact with the actual stock, rather than counting a clamp off the plate.
function clipContact(contact: Polygon, stock: Polygon): Polygon {
  let result = [...contact]
  for (let i = 0; i < stock.length; i++) {
    const a = stock[i]
    const b = stock[(i + 1) % stock.length]
    const previous = result
    result = []
    for (let j = 0; j < previous.length; j++) {
      const p = previous[j]
      const q = previous[(j + 1) % previous.length]
      const start = edgeGap(a, b, p)
      const end = edgeGap(a, b, q)
      if (start >= 0) result.push(p)
      if ((start < 0 && end > 0) || (start > 0 && end < 0))
        result.push(mix(p, q, start / (start - end)))
    }
  }
  return result
}

// The signed distance to the shape is minimized on its rectangular core (a point for a circle).
// Test contact vertices, core corners and projected corners, including crossings of core edges.
function innerGap(shape: ContourShape, contact: Polygon): number {
  let core: Polygon
  if (shape.kind === "circle") core = [shape.center]
  else {
    const r = shape.cornerRadius ?? 0
    const [x, y] = shape.min
    const [u, v] = shape.max
    core = [
      [x + r, y + r],
      [u - r, y + r],
      [u - r, v - r],
      [x + r, v - r],
    ]
  }
  let gap = Infinity
  const consider = (p: Vec2) => {
    gap = Math.min(gap, shapeGap(shape, p))
  }
  contact.forEach(consider)
  for (let i = 0; i < core.length; i++) {
    const p = core[i]
    const q = core[(i + 1) % core.length]
    const interval = insideInterval(contact, p, q)
    if (interval) consider(mix(p, q, (interval[0] + interval[1]) / 2))
    for (let j = 0; j < contact.length; j++) {
      const a = contact[j]
      const b = contact[(j + 1) % contact.length]
      consider(mix(a, b, projection(a, b, p)))
      // A closest contact vertex to a core edge is already considered above.
    }
  }
  return gap
}

type Report = (problem: ClearanceProblem, identity?: number) => void

function holding(input: ContourClearanceInput, stock: Polygon, report: Report) {
  const { shape, keep, plan, tool } = input
  const outer = keep === "inside" ? tool.diameter : 0
  const inner = keep === "outside" ? -tool.diameter : 0
  let outsideHeld = false
  let insideHeld = false
  for (const area of input.clampContacts) {
    const contact = clipContact(ccw(area.outline), stock)
    if (contact.length < 3 || Math.abs(signedArea(contact)) <= EPSILON ** 2)
      continue
    // Do not credit ambiguous contacts spanning a prior hole.
    if (
      input.stock.cutouts.some((hole) => gapBetween(contact, hole) <= EPSILON)
    )
      continue
    if (contact.some((p) => shapeGap(shape, p) > outer + EPSILON))
      outsideHeld = true
    if (innerGap(shape, contact) < inner - EPSILON) insideHeld = true
  }
  const at = plan.moves.at(-1)?.from ?? plan.start
  if (!outsideHeld) report({ code: "stock-not-held", severity: "error", at })
  if (!insideHeld && plan.tabs.length === 0)
    report({ code: "loose-part", severity: "warning", at })
}

const obstacleCodes = {
  clamp: "hits-clamp",
  screw: "hits-screw",
  other: "hits-obstacle",
} as const

/** Conservative, pure clearance check in the caller's common work frame. */
export function checkContour(input: ContourClearanceInput): ClearanceProblem[] {
  const invalid: ClearanceProblem = {
    code: "invalid-input",
    severity: "error",
  }
  if (!validInput(input)) return [invalid]
  const { plan, tool, stock, margin } = input
  const outline = ccw(stock.outline)
  const obstacles = input.obstacles.map((solid) => ({
    ...solid,
    outline: ccw(solidOutline(solid)),
  }))
  const cutouts = stock.cutouts.map(ccw)
  const otherCuts = input.otherCuts.map((area) => ({
    ...area,
    outline: ccw(area.outline),
  }))
  const problems: ClearanceProblem[] = []
  const seen = new Set<string>()
  const report: Report = (problem, identity) => {
    const key = JSON.stringify([problem.code, problem.name, identity])
    if (seen.has(key)) return
    seen.add(key)
    problems.push(problem)
  }
  const radius = tool.diameter / 2
  const holder = tool.holderDiameter / 2

  const check = (sweep: Sweep, cutting: boolean) => {
    // Conservatively require both XY and Z clearance. Z clipping prevents a low
    // obstacle at a different point of a ramp from causing a spurious collision.
    const hit = (
      poly: Polygon,
      interval: Interval | null,
      r: number,
      clearance: number,
      code: ClearanceCode,
      name?: string,
      identity?: number,
      heightGap?: (z: number) => number
    ) => {
      if (!interval) return
      const [lo, hi] = interval
      const a = xy(interpolate(sweep.from, sweep.to, lo))
      const b = xy(interpolate(sweep.from, sweep.to, hi))
      if (gapBetween([a, b], poly) > r + clearance + sweep.error + EPSILON)
        return
      const nearest = closest(poly, a, b)
      const at = sweep.at(lerp(lo, hi, nearest.t))
      const gap = Math.max(
        nearest.gap - r - sweep.error,
        heightGap?.(at[2]) ?? -Infinity
      )
      if (gap <= clearance + 2 * EPSILON)
        report(
          {
            code,
            severity: "error",
            name,
            at,
            gap,
          },
          identity
        )
    }
    if (cutting) {
      const interval = atHeights(sweep, -Infinity, stock.topZ + EPSILON)
      if (interval) {
        const [lo, hi] = interval
        const a = insideGap(outline, xy(interpolate(sweep.from, sweep.to, lo)))
        const b = insideGap(outline, xy(interpolate(sweep.from, sweep.to, hi)))
        const gap = Math.min(a, b) - radius - sweep.error
        if (gap <= EPSILON)
          report({
            code: "outside-stock",
            severity: "error",
            at: sweep.at(a <= b ? lo : hi),
            gap,
          })
        cutouts.forEach((hole, index) =>
          hit(hole, interval, radius, 0, "over-cutout", undefined, index)
        )
        for (const area of otherCuts)
          hit(area.outline, interval, radius, 0, "touches-other-cut", area.name)
      }
    }
    for (const obstacle of obstacles) {
      const top = obstacle.heightUnknown ? Infinity : obstacle.max[2]
      hit(
        obstacle.outline,
        atHeights(
          sweep,
          obstacle.min[2] - tool.stickout - margin - EPSILON,
          top + margin + EPSILON
        ),
        radius,
        margin,
        obstacleCodes[obstacle.kind],
        obstacle.name,
        undefined,
        (z) => Math.max(z - top, obstacle.min[2] - z - tool.stickout)
      )
      hit(
        obstacle.outline,
        atHeights(sweep, -Infinity, top - tool.stickout + margin + EPSILON),
        holder,
        margin,
        "holder-hits",
        obstacle.name,
        undefined,
        (z) => z + tool.stickout - top
      )
    }
    hit(
      outline,
      atHeights(
        sweep,
        -Infinity,
        stock.topZ - tool.stickout + margin + EPSILON
      ),
      holder,
      margin,
      "holder-hits",
      undefined,
      undefined,
      (z) => z + tool.stickout - stock.topZ
    )
  }

  check(straight(plan.start, plan.start), false)
  let previous = plan.start
  for (const move of plan.moves) {
    if (previous.some((value, i) => Math.abs(value - move.from[i]) > EPSILON))
      report(invalid)
    for (const sweep of sweeps(move)) {
      if (sweep) check(sweep, move.kind !== "rapid")
      else report(invalid)
    }
    previous = move.to
  }
  holding(input, outline, report)
  return problems
}
