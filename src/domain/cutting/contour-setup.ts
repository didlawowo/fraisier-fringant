import { surfaceMaterialOf } from "../materials/surface-material"
import type { Operation } from "../operations/operation"
import type { Plate } from "../plate/plate"
import type { Stock } from "../stock/stock"
import type { Tool } from "../tools/tool"
import { isProbe, toolKindKey } from "../tools/tool"
import { lowestFree } from "../tools/tool-table"
import { contourArea } from "./contour-obstacles"
import type { ContourSource } from "./source"

type Shape = ContourSource["shape"]
export const rates = [
  "spindleSpeed",
  "cutFeed",
  "plungeFeed",
  "depthPerPass",
] as const
export type Rates = Pick<ContourSource, (typeof rates)[number]>

/** Tips and flanks that leave a lip, a slope or a thread where a cut must go straight through. */
const SHAPED =
  /\b(ball|bull|chamfer|taper|tapered|thread|face|radius|engraving|v|dovetail|lollipop|drill)\b/

/** Whether a tool cuts a straight wall through the stock, as a contour needs. */
export function cutter(tool: Tool): tool is Tool & { diameter: number } {
  return (
    !isProbe(tool) &&
    !SHAPED.test(toolKindKey(tool.kind)) &&
    !!tool.diameter &&
    tool.diameter > 0 &&
    Number.isFinite(tool.diameter) &&
    /\b(mill|endmill|router|cutter|bit)\b/.test(toolKindKey(tool.kind))
  )
}

/** The tools a contour can use, the widest first: a thin one breaks more easily. */
export const cutters = (tools: readonly Tool[]) =>
  tools.filter(cutter).sort((a, b) => b.diameter - a.diameter)

/** Libraries store rates converted from other units, such as 12000.032 rpm. */
const rounded = (value: number | null | undefined, digits: number) =>
  value ? Number(value.toFixed(digits)) : null

/** The tool's own rates, rounded to what a person would type; a rate it lacks is left out. */
export function presetRates(
  tool: Tool,
  preset = tool.presets.at(0)
): Partial<Rates> {
  const values = [
    rounded(preset?.rpm, 0),
    rounded(preset?.feedRate, 1),
    rounded(preset?.plungeFeed, 1),
    preset?.useStepdown === false ? null : rounded(preset?.stepdown, 3),
  ]
  return Object.fromEntries(
    rates.flatMap((key, i) =>
      values[i] && values[i] > 0 ? [[key, values[i]]] : []
    )
  )
}
export function missingRates(values: Partial<Rates>) {
  return rates.filter(
    (key) => !values[key] || values[key] <= 0 || !Number.isFinite(values[key])
  )
}
/** How much narrower than the shape a tool is, to turn easily in it. */
const TURNS = 8
/** How far below the stock a new contour cuts, in millimetres. */
const OVERCUT = 0.1

/** A new contour's shape: half the stock's size, in its middle. */
function initialShape(stock: Stock, kind: Shape["kind"]): Shape {
  const x = stock.width / 2,
    y = stock.depth / 2
  return kind === "circle"
    ? { kind, center: [x, y], radius: Math.min(x, y) / 2 }
    : { kind, min: [x / 2, y / 2], max: [1.5 * x, 1.5 * y] }
}

/**
 * The tool a new contour starts with, and its rates: the widest whose flutes reach through the
 * stock, that turns easily in the shape and has every rate for the stock's material. The contour
 * is placed first and its settings are reviewed afterwards. Null when no tool is known to suit,
 * which leaves the choice to the user.
 */
export function startingTool(
  tools: readonly Tool[],
  stock: Stock,
  kind: Shape["kind"]
): { tool: Tool; values: Rates } | null {
  const material = surfaceMaterialOf(stock.material)
  if (!material) return null
  const { width, height } = dimensions(initialShape(stock, kind))
  const widest = Math.min(width, height) / TURNS
  for (const tool of cutters(tools)) {
    const { fluteLength } = tool.geometry
    if (tool.diameter > widest) continue
    if (fluteLength != null && fluteLength < stock.height + OVERCUT) continue
    for (const preset of tool.presets) {
      if (surfaceMaterialOf(preset.name) !== material) continue
      const values = presetRates(tool, preset)
      if (!missingRates(values).length) return { tool, values: values as Rates }
    }
  }
  return null
}
export const loosePartRisk = (count: number) => count < 2
export const cutDepth = (stock: Stock, overcut: number) =>
  stock.height + overcut

export function dimensions(shape: Shape) {
  if (shape.kind === "circle")
    return {
      x: shape.center[0],
      y: shape.center[1],
      width: shape.radius * 2,
      height: shape.radius * 2,
    }
  const { min, max } = shape
  return {
    x: (min[0] + max[0]) / 2,
    y: (min[1] + max[1]) / 2,
    width: max[0] - min[0],
    height: max[1] - min[1],
  }
}
export function reshape(
  shape: Shape,
  change: Partial<ReturnType<typeof dimensions>>
): Shape {
  const { x, y, width, height } = { ...dimensions(shape), ...change }
  if (shape.kind === "circle")
    return { kind: "circle", center: [x, y], radius: width / 2 }
  return {
    ...shape,
    min: [x - width / 2, y - height / 2],
    max: [x + width / 2, y + height / 2],
  }
}

export function initialContour(
  plate: Plate,
  stock: Stock,
  kind: Shape["kind"],
  values: Rates
): ContourSource {
  return {
    kind: "contour",
    shape: initialShape(stock, kind),
    keep: "inside",
    tool: lowestFree(new Set(plate.tools.map((t) => t.number))),
    overcut: OVERCUT,
    safeHeight: 5,
    margin: 0.5,
    tabs: { count: 3, width: 2, height: Math.min(stock.height / 3, 0.5) },
    ...values,
  }
}

// Session-only: no new saved project fields. Include the actual tool, not just its slot.
export function centreKey(
  plate: Plate,
  source: ContourSource,
  tool: Tool | undefined
) {
  return JSON.stringify([
    plate.id,
    plate.setup,
    source,
    tool?.id,
    tool?.kind,
    tool?.diameter,
    tool?.geometry,
    tool?.holder,
  ])
}

/** The first active cut whose confirmed centre, if any, is not for the cut as it now stands. */
export function unconfirmedCut(
  plate: Plate,
  confirmed: Readonly<Record<string, string>>,
  toolOf: (operation: Operation, source: ContourSource) => Tool | undefined
): Operation | null {
  return (
    plate.operations.find((operation) => {
      const { source } = operation
      if (operation.suppressed || source.kind !== "contour") return false
      return (
        confirmed[operation.id] !==
        centreKey(plate, source, toolOf(operation, source))
      )
    }) ?? null
  )
}

// Test the entire swept inner envelope against the convex material left inside the outer cut.
// A rounded rectangle is the Minkowski sum of its inset core and its corner disk.
export function nesting(
  inner: ContourSource,
  outer: ContourSource,
  innerDiameter: number,
  outerDiameter: number,
  first: boolean
) {
  const inset = outer.keep === "outside" ? outerDiameter : 0
  const extra = inner.keep === "inside" ? innerDiameter : 0
  const shape = outer.shape
  const { x, y, width, height } = dimensions(shape)
  const r = shape.kind === "circle" ? shape.radius : (shape.cornerRadius ?? 0)
  const contained = contourArea(inner.shape, extra).every(([u, v]) => {
    const dx = Math.abs(u - x) - width / 2 + r,
      dy = Math.abs(v - y) - height / 2 + r
    return (
      Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) +
        Math.min(Math.max(dx, dy), 0) -
        r <
      -inset - 1e-6
    )
  })
  if (!contained) return "check"
  return first ? "allowed" : "reversed"
}
