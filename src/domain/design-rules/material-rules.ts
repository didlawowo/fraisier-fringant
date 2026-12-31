import type { CompiledPlate } from "../compile/compile"
import { contourFrame } from "../cutting/contour-frame"
import { contourObstacles } from "../cutting/contour-obstacles"
import type {
  MaterialCheckInput,
  MaterialProblem,
  WantedPart,
} from "../cutting/material-check"
import type { PartSource } from "../cutting/part/source"
import { error, operationSubject, warning } from "../diagnostics"
import type { Diagnostic } from "../diagnostics"
import { kitForPlate } from "../fixtures/catalog"
import { ownLine } from "../operations/toolpath-parts"
import type { Plate } from "../plate/plate"
import { liftLines } from "./check"

/** What a check needs besides the program's text, which gives its moves. */
export type MaterialCheckRequest = Omit<MaterialCheckInput, "segments">

const isPart = (source: { readonly kind: string }): source is PartSource =>
  source.kind === "part"

/** Whether a plate cuts a part out of a model, which its program is then checked against. */
export const cutsPart = ({ operations }: Plate) =>
  operations.some(({ source }) => isPart(source))

/**
 * What to check a plate's compiled program against: the parts its operations are to leave, in the
 * stock as it lies and is held. Null when a part has no stock or no NC to check.
 */
export function materialCheckRequest(
  plate: Plate,
  { program, spans }: CompiledPlate,
  cutters: MaterialCheckInput["cutters"]
): MaterialCheckRequest | null {
  const { stock, stockAnchor, stockTurn, workOrigin } = plate.setup
  if (!stock) return null
  const parts: WantedPart[] = []
  for (const { id, source } of plate.operations) {
    if (!isPart(source)) continue
    const span = spans.find(({ operationId }) => operationId === id)
    if (!span) return null
    const { shape, position, rotation, overcut, tabs } = source
    const { startLine, endLine } = span
    parts.push({
      operationId: id,
      startLine,
      endLine,
      shape,
      position,
      rotation,
      overcut,
      tabs,
    })
  }
  const { width, depth, height, cutouts } = stock
  const frame = contourFrame({ ...plate.setup, stock })
  return {
    lifts: liftLines(program.lines),
    cutters,
    setup: {
      stock: { width, depth, height, ...(cutouts && { cutouts }) },
      stockAnchor,
      ...(stockTurn !== undefined && { stockTurn }),
      workOrigin,
    },
    parts,
    holds: contourObstacles(plate, kitForPlate(plate), frame).clampContacts.map(
      ({ outline }) => outline
    ),
  }
}

const millimetres = (value: number) => String(Number(value.toFixed(2)))

function problemText({ code, amount, piece }: MaterialProblem, line: string) {
  switch (code) {
    case "cuts-part":
      return `The cutter bites into the part at ${line}.`
    case "rapid-in-stock":
      return `A rapid move goes through ${millimetres(amount)} mm of material at ${line}.`
    case "loose-part":
      return piece === "part"
        ? `The part comes loose at ${line}, before its cut ends.`
        : `A piece of waste comes loose at ${line} and can jam the cutter.`
    case "too-deep":
      return `The cutter goes ${millimetres(amount)} mm under the stock at ${line}, deeper than set.`
    case "left-over":
      return `Material is left on the part, last cut near ${line}.`
  }
}

/** What a check found, as the plate's diagnostics. */
export function materialDiagnostics(
  problems: readonly MaterialProblem[],
  plate: Plate,
  { spans }: CompiledPlate
): Diagnostic[] {
  const [ox, oy, oz] = plate.setup.workOrigin
  return problems.flatMap((problem) => {
    const { code, severity, operationId, line } = problem
    const operation = plate.operations.find(({ id }) => id === operationId)
    const span = spans.find((item) => item.operationId === operationId)
    if (!operation || !span) return []
    const [x, y, z] = problem.at
    const report = severity === "error" ? error : warning
    return [
      report(
        `material/${code}`,
        `${operation.name}: ${problemText(problem, `line ${line} of the program`)}`,
        {
          subject: operationSubject(operationId),
          line: ownLine(operation, line - span.bodyStartLine + 1),
          lines: [{ start: line, end: line }],
          places: [{ kind: "point", at: [ox + x, oy + y, oz + z] }],
          fix: { kind: "edit-operation", operationId },
        }
      ),
    ]
  })
}
