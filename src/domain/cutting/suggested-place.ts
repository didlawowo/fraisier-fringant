import type { FixtureKit } from "../fixtures/fixture-kit"
import { toolpathBoundsOf } from "../compile/cutting-bounds"
import { diagnosticOperation } from "../diagnostics"
import type { Diagnostic } from "../diagnostics"
import { solidOutline } from "../fixtures/solids"
import { gapBetween } from "../geometry/convex"
import type { Vec2 } from "../geometry/frame"
import { rectCorners } from "../geometry/rect"
import { machiningPrograms } from "../operations/kept-nc"
import type { Operation } from "../operations/operation"
import type { Plate } from "../plate/plate"
import type { Tool } from "../tools/tool"
import { obstaclePointGap } from "./clearance"
import { contourFrame } from "./contour-frame"
import { contourArea, contourObstacles } from "./contour-obstacles"
import { boundTool, contourKind } from "./contour-operation"
import { boundTools } from "../tools/tool-table"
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
 * What the plate's programs that keep their NC (imported files, PCB) cut, on the stock, each as
 * the rectangle around it, grown by the widest of its tools. Null when where one cuts is not known.
 */
function importedCuts(
  plate: Plate,
  tools: readonly Tool[],
  kit: FixtureKit,
  frame: ReturnType<typeof contourFrame>
): readonly Vec2[][] | null {
  const outlines: Vec2[][] = []
  for (const operation of plate.operations) {
    const { suppressed, source } = operation
    if (suppressed || source.kind === "contour" || source.kind === "part")
      continue
    const programs = machiningPrograms(
      { ...plate, operations: [operation] },
      kit
    )
    if (!programs.length) continue
    const cut = programs.includes(null) ? null : toolpathBoundsOf(programs)
    if (!cut?.ok) return null
    let radius = 0
    const bound = boundTools(plate, operation)
    for (const { local } of operation.tools) {
      const tool = tools.find(({ id }) => id === bound.get(local))
      if (!tool?.diameter) return null
      radius = Math.max(radius, tool.diameter / 2)
    }
    const [x, y] = plate.setup.workOrigin
    const { min, max } = cut.bounds
    const grown = {
      min: [min[0] - radius + x, min[1] - radius + y] as const,
      max: [max[0] + radius + x, max[1] + radius + y] as const,
    }
    outlines.push(rectCorners(grown).map(frame.local))
  }
  return outlines
}

export type PlaceFound = {
  readonly place: ContourSource | null
  /** Whether every place was looked at; without it, one may still exist. */
  readonly complete: boolean
  /** Set when where another program of the plate cuts is not known, so no place was looked for. */
  readonly unread?: true
}

/**
 * The nearest place on its stock where a contour of the same size has nothing against it: its own
 * clearance, the other plates', the imported programs of its plate, and the marks of its dry run.
 * Every check is the one the contour is held to, with a margin 1 mm wider. A full check takes up
 * to a fifth of a second, so the search yields before each: its caller decides when to go on.
 */
export function* placeSearch(
  plate: Plate,
  operation: Operation,
  tools: readonly Tool[],
  kit: FixtureKit,
  plates: readonly Plate[]
): Generator<undefined, PlaceFound> {
  const none: PlaceFound = { place: null, complete: true }
  const { source } = operation
  const { stock } = plate.setup
  if (source.kind !== "contour" || !stock) return none
  const tool = boundTool(operation, source.tool, plate, tools)
  if (!tool?.diameter) return none
  const { x, y, width, height } = dimensions(source.shape)
  const outside = source.keep === "inside" ? tool.diameter : 0
  const reach: Vec2 = [width / 2 + outside, height / 2 + outside]

  const frame = contourFrame({ ...plate.setup, stock })
  const own = contourObstacles(plate, kit, frame)
  const others = neighbourObstacles(plate, plates, kit, frame)
  // No place holds a stock that nothing clamps.
  if (!own.clampContacts.length && !others.clampContacts.length) return none
  const imported = importedCuts(plate, tools, kit, frame)
  if (!imported) return { place: null, complete: false, unread: true }
  const outlines = [...own.obstacles, ...others.obstacles]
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
  let besideImport = true
  const plausible = (shape: Shape) => {
    const path = reshape(shape, {
      width: width + 2 * side,
      height: height + 2 * side,
    })
    if (
      !outlines.every((outline) => clears(path, outline, clear)) ||
      !holes.every((hole) => clears(path, hole, radius))
    )
      return false
    if (imported.every((outline) => clears(path, outline, clear))) return true
    // The rectangle around a program covers more than it cuts: there may be room in it.
    besideImport = false
    return false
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
    const problems = [
      ...(resolved.diagnostics ?? []),
      ...(resolved.ok ? [] : [resolved.error]),
    ].filter(({ severity }) => severity === "error")
    // Another plate's clamp can hold this stock, which only the neighbour check knows.
    // Flutes too short are so anywhere: the contour reports them wherever it is.
    if (
      problems.some(
        ({ code }) =>
          code !== "contour-stock-not-held" &&
          code !== "contour-flutes-too-short"
      )
    )
      return false
    const unheld = problems.some(
      ({ code }) => code === "contour-stock-not-held"
    )
    const neighbours = checkNeighbours(placed, plates, tools, kit)
    if (unheld && !neighbours.holdingOverrides[operation.id]) return false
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
    if (++checks > CHECKS) return { place: null, complete: false }
    yield
    if (free(shape)) return { place: { ...source, shape }, complete: true }
  }
  return { place: null, complete: besideImport }
}
