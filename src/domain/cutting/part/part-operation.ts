import { PLAIN_NC } from "../../compile/nc-unit"
import { error, operationSubject, warning } from "../../diagnostics"
import type { Diagnostic } from "../../diagnostics"
import type { OperationKind, OperationResolution } from "../../operations/kinds"
import type { Operation } from "../../operations/operation"
import { fail, ok } from "../../primitives"
import type { contourFrame } from "../contour-frame"
import { contourObstacles } from "../contour-obstacles"
import { contourNc } from "../contour-operation"
import { holderGeometry } from "../contour-tool"
import { partOnPlate, reviewPart } from "./placement"
import type { PartProblem } from "./placement"
import { wholeCut } from "./plan"
import { followsFlutes, roundsFeet } from "./setup"
import type { PartPlanError } from "./plan"

export const PART_PLAN_MESSAGES: Record<PartPlanError, string> = {
  "invalid-dimension": "Invalid part dimensions.",
  "part-too-tall": "The part is thicker than the stock.",
  "part-too-thin":
    "The part is thinner than the stock. Use stock of its thickness.",
  "tool-too-large":
    "The tool is too large for a hole, a pocket or a gap of the part.",
  "tab-too-high": "A tab is higher than the stock.",
  "tabs-overlap": "The part's tabs do not fit around it.",
  "limit-exceeded": "The part exceeds the planning limits.",
}

export const PART_CLEARANCE_MESSAGES: Record<PartProblem["code"], string> = {
  "outside-stock": "The part leaves the stock.",
  "over-cutout": "The part crosses a through-cutout.",
  "hits-clamp": "The tool is too close to a clamp.",
  "hits-screw": "The tool is too close to a screw.",
  "hits-obstacle": "The tool is too close to an obstacle.",
  "holder-hits": "The holder does not clear the stock or fixture.",
  "touches-other-cut": "The part touches another cut.",
  "stock-not-held": "No clamp holds the outside of the stock.",
  "loose-stock": "A piece of stock beside the part would come loose.",
  "tabs-not-held": "The part's tabs do not fit in the stock around it.",
  "loose-part": "The cut part may come loose.",
  "invalid-input": "The part's clearance data is invalid.",
}

const details = ({ id }: Operation) => ({
  subject: operationSubject(id),
  fix: { kind: "edit-operation" as const, operationId: id },
})

/** What is wrong where a part lies, on its operation. */
export const partDiagnostic = (
  operation: Operation,
  { code, severity, name, at }: PartProblem,
  frame: ReturnType<typeof contourFrame>
): Diagnostic => ({
  ...error(
    `part-${code}`,
    `${operation.name}: ${PART_CLEARANCE_MESSAGES[code]}${name ? ` Fixture or cut: ${name}.` : ""}`,
    details(operation)
  ),
  severity,
  ...(at && { places: [{ kind: "point", at: frame.pointOnBed(at) }] }),
})

export const partKind: OperationKind<"part"> = {
  kind: "part",
  label: "Part from a model",
  generated: true,
  verbatim: false,
  phase: () => "machining",
  tools: ({ source }) => [source.tool],
  resolve: (operation, plate, { kit, tools }): OperationResolution => {
    const { source } = operation
    const report = (code: string, message: string) =>
      error(code, `${operation.name}: ${message}`, details(operation))
    if (!plate.setup.stock)
      return fail(report("part-no-stock", "The part needs stock on the plate."))
    const placed = partOnPlate(source, plate, tools, operation)
    if (!placed)
      return fail(report("part-no-tool", "Assign a cutting tool to the part."))
    const { frame, setup, tool } = placed
    const { planned, problems } = reviewPart(
      source,
      placed,
      contourObstacles(plate, kit, frame)
    )
    const diagnostics = problems.map((problem) =>
      partDiagnostic(operation, problem, frame)
    )
    // Tabs that do not fit are already one of the problems of the part's place.
    if (!planned.ok && !problems.some(({ code }) => code === "tabs-not-held"))
      diagnostics.push(report("part-plan", PART_PLAN_MESSAGES[planned.error]))
    const behind = followsFlutes(
      tool,
      plate.setup.stock.height + source.overcut
    )
    if (behind === "wider")
      diagnostics.push(
        report(
          "part-flutes-too-short",
          "The tool's flutes are shorter than the cut is deep, and its shank is wider: it would hit the stock."
        )
      )
    if (behind === "rubs")
      diagnostics.push(
        warning(
          "part-flutes-short",
          `${operation.name}: The tool's flutes are shorter than the cut is deep: its shank may rub in the cut.`,
          details(operation)
        )
      )
    if (roundsFeet(tool))
      diagnostics.push(
        warning(
          "part-rounded-feet",
          `${operation.name}: The tool's corners are rounded: it leaves metal at the foot of the walls. Use a square-ended cutter.`,
          details(operation)
        )
      )
    if (planned.ok && planned.value.roundedCorners)
      diagnostics.push(
        warning(
          "part-rounded-corners",
          `${operation.name}: Inner corners keep the tool's radius.`,
          details(operation)
        )
      )
    if (!holderGeometry(tool, setup.diameter).known)
      diagnostics.push(
        warning(
          "part-holder-unknown",
          `${operation.name}: The holder clearance could not be verified.`,
          details(operation)
        )
      )
    if (
      plate.setup.fixtures.some(
        ({ enabled, fromPhoto }) => enabled && fromPhoto
      )
    )
      diagnostics.push(
        warning(
          "part-fixture-from-photo",
          `${operation.name}: Some fixtures are only where the photo shows them. Check their places, then lock them.`,
          details(operation)
        )
      )
    const blocking = diagnostics.find((item) => item.severity === "error")
    if (blocking || !planned.ok)
      return {
        ...fail(blocking ?? diagnostics[0]),
        diagnostics: diagnostics.filter((item) => item !== blocking),
      }
    return {
      ...ok({
        nc: contourNc(wholeCut(planned.value), source, frame),
        policy: PLAIN_NC,
        reviewLines: [],
      }),
      diagnostics,
    }
  },
}
