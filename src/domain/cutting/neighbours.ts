import { error, operationSubject } from "../diagnostics"
import type { Diagnostic } from "../diagnostics"
import type { FixtureKit } from "../fixtures/fixture-kit"
import { rectCorners } from "../geometry/rect"
import type { Operation } from "../operations/operation"
import { plateStockShape } from "../plate/bed-conflicts"
import { plateLabel } from "../plate/plate"
import type { Plate } from "../plate/plate"
import { isProbe } from "../tools/tool"
import type { Tool } from "../tools/tool"
import { checkContour } from "./clearance"
import type { ContourClearanceInput } from "./clearance"
import { planContour } from "./contour"
import { contourFrame } from "./contour-frame"
import {
  contourObstacles,
  fixtureObstacles,
  obstacleInFrame,
} from "./contour-obstacles"
import {
  boundTool,
  CLEARANCE_MESSAGES,
  holderGeometry,
} from "./contour-operation"
import { partDiagnostic } from "./part/part-operation"
import { partClearance, partOnPlate } from "./part/placement"
import { planPart } from "./part/plan"
import type { PartSource } from "./part/source"

/** All other plates, including those without stock but carrying fixtures. */
export function neighbourObstacles(
  plate: Plate,
  plates: readonly Plate[],
  kit: FixtureKit,
  frame: ReturnType<typeof contourFrame>
) {
  const obstacles: ContourClearanceInput["obstacles"][number][] = []
  const clampContacts: ContourClearanceInput["clampContacts"][number][] = []
  const supports = [plate, ...plates.filter((other) => other.id !== plate.id)]
  plates.forEach((other, index) => {
    if (other.id === plate.id) return
    const name = plateLabel(other, index)
    const fixtures = fixtureObstacles(other, plate, kit, frame, supports)
    obstacles.push(
      ...fixtures.obstacles.map((solid) => ({
        ...solid,
        name: `${name}: ${solid.name}`,
      }))
    )
    clampContacts.push(...fixtures.clampContacts)
    const stock = plateStockShape(other)
    if (stock)
      for (const part of stock.parts ?? [stock])
        obstacles.push(
          obstacleInFrame({ ...part, kind: "other", name }, plate, frame)
        )
  })
  return { obstacles, clampContacts }
}

export type NeighbourCheck = {
  readonly diagnostics: readonly Diagnostic[]
  /** Only true when a neighbour's actual contact removes the local stock-not-held error. */
  readonly holdingOverrides: Readonly<Record<string, boolean>>
}

/** A part against what the other plates carry, and whether only their clamps hold its stock. */
function checkPart(
  operation: Operation,
  source: PartSource,
  plate: Plate,
  tools: readonly Tool[],
  neighbours: Pick<ContourClearanceInput, "obstacles" | "clampContacts">,
  ownContacts: ContourClearanceInput["clampContacts"]
): { problems: Diagnostic[]; holds: boolean } {
  const placed = partOnPlate(source, plate, tools, operation)
  if (!placed) return { problems: [], holds: false }
  const plan = planPart(source, placed.setup)
  if (!plan.ok) return { problems: [], holds: false }
  const problems = partClearance(source, plan.value, placed, {
    obstacles: neighbours.obstacles,
    clampContacts: [...ownContacts, ...neighbours.clampContacts],
  })
  const local = partClearance(source, plan.value, placed, {
    obstacles: [],
    clampContacts: ownContacts,
  })
  return {
    // As for contours: what no neighbour causes belongs to compilation.
    problems: problems
      .filter(({ name, code }) => name || code === "invalid-input")
      .map((problem) => ({
        ...partDiagnostic(operation, problem, placed.frame),
        severity: "error",
      })),
    holds:
      local.some(({ code }) => code === "stock-not-held") &&
      !problems.some(
        ({ code }) => code === "stock-not-held" || code === "invalid-input"
      ),
  }
}

/** Additional diagnostics only; local compilation remains responsible for its own errors. */
export function checkNeighbours(
  plate: Plate,
  plates: readonly Plate[],
  tools: readonly Tool[],
  kit: FixtureKit
): NeighbourCheck {
  const diagnostics: Diagnostic[] = []
  const overrides: [string, boolean][] = []
  const { stock } = plate.setup
  const active = plate.operations.filter(
    (op) =>
      !op.suppressed &&
      (op.source.kind === "contour" || op.source.kind === "part")
  )
  if (!stock)
    return {
      diagnostics,
      holdingOverrides: Object.fromEntries(active.map((op) => [op.id, false])),
    }
  const frame = contourFrame({ ...plate.setup, stock })
  const neighbours = neighbourObstacles(plate, plates, kit, frame)
  const own = contourObstacles(plate, kit, frame)
  for (const operation of active) {
    overrides.push([operation.id, false])
    const { source } = operation
    if (source.kind === "part") {
      const { problems, holds } = checkPart(
        operation,
        source,
        plate,
        tools,
        neighbours,
        own.clampContacts
      )
      diagnostics.push(...problems)
      overrides[overrides.length - 1][1] = holds
      continue
    }
    if (source.kind !== "contour") continue
    const tool = boundTool(operation, source.tool, plate, tools)
    if (
      !tool ||
      isProbe(tool) ||
      !tool.diameter ||
      !Number.isFinite(tool.diameter) ||
      tool.diameter <= 0
    )
      continue
    const plan = planContour({
      ...source,
      toolDiameter: tool.diameter,
      topZ: frame.topZ,
      thickness: stock.height,
      safeZ: frame.topZ + source.safeHeight,
    })
    if (!plan.ok) continue
    const input: ContourClearanceInput = {
      plan: plan.value,
      shape: source.shape,
      keep: source.keep,
      tool: { diameter: tool.diameter, ...holderGeometry(tool, tool.diameter) },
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
      margin: source.margin,
      obstacles: neighbours.obstacles,
      clampContacts: [...own.clampContacts, ...neighbours.clampContacts],
      otherCuts: [],
    }
    const problems = checkContour(input)
    const local = checkContour({
      ...input,
      obstacles: [],
      clampContacts: own.clampContacts,
    })
    if (
      local.some((problem) => problem.code === "stock-not-held") &&
      !problems.some(
        (problem) =>
          problem.code === "stock-not-held" || problem.code === "invalid-input"
      )
    )
      overrides[overrides.length - 1][1] = true
    for (const problem of problems) {
      // The unnamed stock errors and the holding/loose-part decisions belong to compilation.
      if (!problem.name && problem.code !== "invalid-input") continue
      diagnostics.push(
        error(
          `contour-${problem.code}`,
          `${operation.name}: ${CLEARANCE_MESSAGES[problem.code]}${problem.name ? ` Fixture or contour: ${problem.name}.` : ""}`,
          {
            subject: operationSubject(operation.id),
            fix: { kind: "edit-operation", operationId: operation.id },
            ...(problem.at && {
              places: [{ kind: "point", at: frame.pointOnBed(problem.at) }],
            }),
          }
        )
      )
    }
  }
  return { diagnostics, holdingOverrides: Object.fromEntries(overrides) }
}
