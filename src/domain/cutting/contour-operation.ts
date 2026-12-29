import { nesting } from "./contour-setup"
import { error, operationSubject, warning } from "../diagnostics"
import type { Diagnostic } from "../diagnostics"
import { PLAIN_NC } from "../compile/nc-unit"
import type { OperationKind, OperationResolution } from "../operations/kinds"
import type { Operation } from "../operations/operation"
import type { Plate } from "../plate/plate"
import { COORDINATE_LIMIT, fail, ok } from "../primitives"
import { rectCorners } from "../geometry/rect"
import { isProbe } from "../tools/tool"
import type { Tool } from "../tools/tool"
import { checkContour } from "./clearance"
import type { ClearanceCode } from "./clearance"
import { planContour } from "./contour"
import type { ContourError, ContourPlan } from "./contour"
import { contourFrame } from "./contour-frame"
import { contourArea, contourObstacles } from "./contour-obstacles"
import type { ContourSource } from "./source"

const PLAN_MESSAGES: Record<ContourError, string> = {
  "invalid-dimension": "Invalid contour dimensions.",
  "tool-too-large": "The tool is too large for the contour.",
  "inner-corner-too-small": "The inner corner is too small for the tool.",
  "tab-too-high": "A tab is higher than the stock.",
  "tabs-overlap": "The tabs and their ramps overlap.",
  "unsafe-z": "The contour clearance height is unsafe.",
  "limit-exceeded": "The contour exceeds the planning limits.",
}

export const CLEARANCE_MESSAGES: Record<ClearanceCode, string> = {
  "outside-stock": "The contour leaves the stock.",
  "over-cutout": "The contour crosses a through-cutout.",
  "hits-clamp": "The tool is too close to a clamp.",
  "hits-screw": "The tool is too close to a screw.",
  "hits-obstacle": "The tool is too close to an obstacle.",
  "holder-hits": "The holder does not clear the stock or fixture.",
  "touches-other-cut": "The contour touches another contour.",
  "stock-not-held": "No clamp holds the outside of the stock.",
  "loose-part": "The cut part may come loose.",
  "invalid-input": "The contour clearance data is invalid.",
}

export function boundTool(
  operation: Operation,
  local: number,
  plate: Plate,
  tools: readonly Tool[]
): Tool | undefined {
  const number = operation.tools.find(
    (binding) => binding.local === local
  )?.plate
  const entry = plate.tools.find((item) => item.number === number)
  return tools.find((tool) => tool.id === entry?.toolId)
}

/** The assembly gauge length is measured from the tip, the holder gauge length from its nose. */
export function holderGeometry(tool: Tool, diameter: number) {
  const assembly = tool.geometry.assemblyGaugeLength
  const gauge = tool.holder?.gaugeLength
  const stickout =
    assembly != null && gauge != null && assembly > gauge
      ? assembly - gauge
      : null
  const segments = tool.holder?.segments ?? []
  const diameters = segments.flatMap((segment) => [
    segment.lowerDiameter,
    segment.upperDiameter,
  ])
  const holderDiameter =
    diameters.length && diameters.every((value) => value != null && value > 0)
      ? Math.max(...diameters.map((value) => value ?? 0))
      : null
  return {
    // When uncertain, still check the cutter along its whole possible length. Do not claim
    // a holder clearance from a nominal or invented stickout or diameter.
    stickout: stickout ?? COORDINATE_LIMIT,
    holderDiameter: holderDiameter ?? diameter,
    known: stickout !== null && holderDiameter !== null,
  }
}

/** To 0.0001 mm: an arc carries six words, and a machine refuses a line that is too long. */
const word = (letter: string, value: number) =>
  `${letter}${Number(value.toFixed(4))}`

/** Keep the planner's endpoints, direction, ramping and feeds, with relative I/J offsets. */
function contourNc(
  plan: ContourPlan,
  source: ContourSource,
  frame: ReturnType<typeof contourFrame>
): string {
  const xy = (point: readonly [number, number]) => {
    const [x, y] = frame.work(point)
    return `${word("X", x)} ${word("Y", y)}`
  }
  const lines = [
    "G21 G90 G17 G94",
    `T${source.tool} M6`,
    // Combining retracts the tool to the machine's clearance before every operation. It crosses
    // the bed up there and only then comes down: the clearance check covers no crossing lower.
    `G0 ${xy([plan.start[0], plan.start[1]])}`,
    `G0 ${word("Z", plan.start[2])}`,
    `M3 ${word("S", source.spindleSpeed)}`,
  ]
  for (const move of plan.moves) {
    const [x, y, z] = move.to
    const movesXY = move.from[0] !== x || move.from[1] !== y
    const end = movesXY ? `${xy([x, y])} ${word("Z", z)}` : word("Z", z)
    if (move.kind === "rapid") lines.push(`G0 ${end}`)
    else if (move.kind === "line")
      lines.push(`G1 ${end} ${word("F", move.feed)}`)
    else {
      const [cx, cy] = frame.work(move.center)
      const [fx, fy] = frame.work([move.from[0], move.from[1]])
      lines.push(
        `G${move.clockwise ? 2 : 3} ${end} ${word("I", cx - fx)} ${word("J", cy - fy)} ${word("F", move.feed)}`
      )
    }
  }
  lines.push("M5")
  return lines.join("\n")
}

export const contourKind: OperationKind<"contour"> = {
  kind: "contour",
  label: "Contour",
  generated: true,
  verbatim: false,
  phase: () => "machining",
  tools: ({ source }) => [source.tool],
  resolve: (operation, plate, { kit, tools }): OperationResolution => {
    const { source } = operation
    const subject = operationSubject(operation.id)
    const details = {
      subject,
      fix: { kind: "edit-operation", operationId: operation.id } as const,
    }
    const report = (code: string, message: string) =>
      error(code, `${operation.name}: ${message}`, details)
    const stock = plate.setup.stock
    if (!stock)
      return fail(
        report("contour-no-stock", "The contour needs stock on the plate.")
      )
    const tool = boundTool(operation, source.tool, plate, tools)
    if (!tool || isProbe(tool))
      return fail(
        report("contour-no-tool", "Assign a cutting tool to the contour.")
      )
    const diameter = tool.diameter
    if (!diameter || diameter <= 0)
      return fail(
        report(
          "contour-no-diameter",
          "The contour tool has no cutting diameter."
        )
      )
    const frame = contourFrame({ ...plate.setup, stock })
    const planned = planContour({
      ...source,
      toolDiameter: diameter,
      thickness: stock.height,
      topZ: frame.topZ,
      safeZ: frame.topZ + source.safeHeight,
    })
    if (!planned.ok)
      return fail(report("contour-plan", PLAN_MESSAGES[planned.error]))
    const holder = holderGeometry(tool, diameter)
    const actual = contourObstacles(plate, kit, frame)
    const orderErrors: Diagnostic[] = []
    const problems = checkContour({
      ...actual,
      plan: planned.value,
      shape: source.shape,
      keep: source.keep,
      tool: {
        diameter,
        stickout: holder.stickout,
        holderDiameter: holder.holderDiameter,
      },
      stock: {
        outline: rectCorners({ min: [0, 0], max: [stock.width, stock.depth] }),
        bottomZ: frame.bottomZ,
        topZ: frame.topZ,
        cutouts: (stock.cutouts ?? []).map((cut) =>
          rectCorners({
            min: [cut.x, cut.y],
            max: [cut.x + cut.width, cut.y + cut.depth],
          })
        ),
      },
      otherCuts: plate.operations.flatMap((other, index) => {
        if (
          other.id === operation.id ||
          other.suppressed ||
          other.source.kind !== "contour"
        )
          return []
        const otherTool = boundTool(other, other.source.tool, plate, tools)
        if (otherTool?.diameter) {
          const order = nesting(
            source,
            other.source,
            diameter,
            otherTool.diameter,
            plate.operations.findIndex((op) => op.id === operation.id) < index
          )
          if (order === "allowed") return []
          if (order === "reversed") {
            orderErrors.push({
              ...report(
                "contour-order",
                "Cut the inner contour before the outer contour."
              ),
              places: [
                { kind: "point", at: frame.pointOnBed(planned.value.start) },
              ],
            })
            return []
          }
        }
        const extra =
          other.source.keep === "inside"
            ? (otherTool?.diameter ?? COORDINATE_LIMIT)
            : 0
        return [
          { name: other.name, outline: contourArea(other.source.shape, extra) },
        ]
      }),
      margin: source.margin,
    })
    const diagnostics: Diagnostic[] = problems.map((problem) => ({
      ...report(
        `contour-${problem.code}`,
        problem.name
          ? `${CLEARANCE_MESSAGES[problem.code]} Fixture or contour: ${problem.name}.`
          : CLEARANCE_MESSAGES[problem.code]
      ),
      severity: problem.severity,
      ...(problem.at && {
        places: [{ kind: "point", at: frame.pointOnBed(problem.at) }],
      }),
    }))
    diagnostics.unshift(...orderErrors)
    if (!holder.known)
      diagnostics.push(
        warning(
          "contour-holder-unknown",
          `${operation.name}: The holder clearance could not be verified.`,
          details
        )
      )
    if (
      plate.setup.fixtures.some(
        ({ enabled, fromPhoto }) => enabled && fromPhoto
      )
    )
      diagnostics.push(
        warning(
          "contour-fixture-from-photo",
          `${operation.name}: Some fixtures are only where the photo shows them. Check their places, then lock them.`,
          details
        )
      )
    const blocking = diagnostics.find((item) => item.severity === "error")
    if (blocking)
      return {
        ...fail(blocking),
        diagnostics: diagnostics.filter((item) => item !== blocking),
      }
    return {
      ...ok({
        nc: contourNc(planned.value, source, frame),
        policy: PLAIN_NC,
        reviewLines: [],
      }),
      diagnostics,
    }
  },
}
