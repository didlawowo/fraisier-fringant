import type { FixtureKit } from "../fixtures/fixture-kit"
import { diagnosticOperation } from "../diagnostics"
import type { Diagnostic } from "../diagnostics"
import { solidOutline } from "../fixtures/solids"
import { gapBetween } from "../geometry/convex"
import type { Vec2 } from "../geometry/frame"
import { rectCorners } from "../geometry/rect"
import type { Operation } from "../operations/operation"
import type { Plate } from "../plate/plate"
import type { Tool } from "../tools/tool"
import { obstaclePointGap } from "./clearance"
import { contourFrame } from "./contour-frame"
import { contourArea, contourObstacles } from "./contour-obstacles"
import { boundTool, contourKind } from "./contour-operation"
import { dimensions, reshape } from "./contour-setup"
import { dryRun } from "./dry-run"
import { checkNeighbours, neighbourObstacles } from "./neighbours"
import type { ContourSource } from "./source"

/** What is wrong with where a contour is, which moving it can resolve. */
const PLACE_CODES: ReadonlySet<string> = new Set([
  "contour-outside-stock",
  "contour-over-cutout",
  "contour-hits-clamp",
  "contour-hits-screw",
  "contour-hits-obstacle",
  "contour-holder-hits",
  "contour-touches-other-cut",
  "contour-stock-not-held",
  "contour-order",
  "dry-mark",
])

export const isPlaceProblem = ({ code, severity }: Diagnostic) =>
  severity === "error" && PLACE_CODES.has(code)

/** Between two places tried, in millimetres; more on a stock where it makes too many. */
const STEP = 2
const PLACES = 4000
/** Full checks made at most: the places they refuse all pass the quick one. */
const CHECKS = 40
/** Kept free beyond the contour's own margin, so that the place is not at the limit. */
const COMFORT = 1

type Shape = ContourSource["shape"]

/** Whether a fixture's outline keeps `clear` from the line the tool's centre follows. */
function clears(path: Shape, outline: readonly Vec2[], clear: number) {
  if (path.kind === "circle") {
    const [x, y] = path.center
    return (
      obstaclePointGap(outline, path.center) > path.radius + clear ||
      outline.every(([u, v]) => Math.hypot(u - x, v - y) < path.radius - clear)
    )
  }
  const { min, max } = path
  return (
    gapBetween(contourArea(path, clear), outline) > 0 ||
    outline.every(
      ([u, v]) =>
        u > min[0] + clear &&
        u < max[0] - clear &&
        v > min[1] + clear &&
        v < max[1] - clear
    )
  )
}

/**
 * The nearest place on its stock where a contour of the same size has nothing against it: its own
 * clearance, the other plates', and the marks of its dry run. Every check is the one the contour
 * is held to, with a margin 1 mm wider. Null when there is none.
 */
export function suggestedPlace(
  plate: Plate,
  operation: Operation,
  tools: readonly Tool[],
  kit: FixtureKit,
  plates: readonly Plate[]
): ContourSource | null {
  const { source } = operation
  const { stock } = plate.setup
  if (source.kind !== "contour" || !stock) return null
  const tool = boundTool(operation, source.tool, plate, tools)
  if (!tool?.diameter) return null
  const { x, y, width, height } = dimensions(source.shape)
  const outside = source.keep === "inside" ? tool.diameter : 0
  const reach: Vec2 = [width / 2 + outside, height / 2 + outside]

  const frame = contourFrame({ ...plate.setup, stock })
  const outlines = [
    ...contourObstacles(plate, kit, frame).obstacles,
    ...neighbourObstacles(plate, plates, kit, frame).obstacles,
  ]
    .filter((solid) => solid.heightUnknown || solid.max[2] >= frame.bottomZ)
    .map((solid) => solidOutline(solid))
  const holes = (stock.cutouts ?? []).map((cut) =>
    rectCorners({
      min: [cut.x, cut.y],
      max: [cut.x + cut.width, cut.y + cut.depth],
    })
  )
  const radius = tool.diameter / 2
  const side = source.keep === "inside" ? radius : -radius
  const clear = radius + source.margin + COMFORT
  // Refuses most places at once; those it lets through still get every check.
  const plausible = (shape: Shape) => {
    const path = reshape(shape, {
      width: width + 2 * side,
      height: height + 2 * side,
    })
    return (
      outlines.every((outline) => clears(path, outline, clear)) &&
      holes.every((hole) => clears(path, hole, radius))
    )
  }

  const free = (shape: Shape) => {
    const moved = {
      ...operation,
      source: { ...source, shape, margin: source.margin + COMFORT },
    }
    const placed = {
      ...plate,
      operations: plate.operations.map((other) =>
        other.id === operation.id ? moved : other
      ),
    }
    const resolved = contourKind.resolve(moved, placed, { kit, tools })
    const own = [
      ...(resolved.diagnostics ?? []),
      ...(resolved.ok ? [] : [resolved.error]),
    ].filter(({ severity }) => severity === "error")
    // Another plate's clamp can hold this stock, which only the neighbour check knows.
    if (own.some(({ code }) => code !== "contour-stock-not-held")) return false
    const neighbours = checkNeighbours(placed, plates, tools, kit)
    if (own.length && !neighbours.holdingOverrides[operation.id]) return false
    if (
      neighbours.diagnostics.some(
        (problem) => diagnosticOperation(problem) === operation.id
      )
    )
      return false
    const marks = dryRun(placed, moved, tools, kit, plates)
    return marks.ok && marks.value.marks.every(({ reason }) => !reason)
  }

  const step = Math.max(STEP, Math.sqrt((stock.width * stock.depth) / PLACES))
  const places: { at: Vec2; away: number }[] = []
  const along = (from: number, size: number, edge: number) => {
    const values: number[] = []
    const first = Math.ceil((edge - from) / step)
    for (let i = first; from + i * step <= size - edge; i++)
      values.push(from + i * step)
    return values
  }
  for (const u of along(x, stock.width, reach[0]))
    for (const v of along(y, stock.depth, reach[1]))
      places.push({ at: [u, v], away: Math.hypot(u - x, v - y) })
  places.sort((a, b) => a.away - b.away)
  let checks = 0
  for (const { at } of places) {
    const shape = reshape(source.shape, {
      x: Math.round(at[0] * 10) / 10,
      y: Math.round(at[1] * 10) / 10,
    })
    if (!plausible(shape)) continue
    if (++checks > CHECKS) return null
    if (free(shape)) return { ...source, shape }
  }
  return null
}
