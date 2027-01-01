import { plateDiagnostics } from "@/app/workspace/diagnostics"
import { checkNeighbours } from "@/domain/cutting/neighbours"
import { kitForPlate } from "@/domain/fixtures/catalog"
import type { Plate } from "@/domain/plate/plate"
import { ok } from "@/domain/primitives"
import type { Result } from "@/domain/primitives"
import type { Stock } from "@/domain/stock/stock"
import { plateDifferences } from "@/domain/workspace/version-tree"
import type { PlateDifference } from "@/domain/workspace/version-tree"
import type { ProjectVersion } from "@/domain/workspace/versions"
import { applyCommand } from "@/domain/workspace/workspace"
import type {
  WorkspaceCommand,
  WorkspaceState,
} from "@/domain/workspace/workspace"
import { placementKey } from "@/features/measure/measure-store"
import { recordOf } from "@/formats/project/measure-record"

/** The stock each plate is to have in the variant, by plate id; the others keep theirs. */
export type VariantStocks = Readonly<Record<string, Stock>>

/** Goes back to the version, then gives the plates their stock as the inspector does. */
export const variantCommands = (
  { id }: ProjectVersion,
  stocks: VariantStocks
): readonly WorkspaceCommand[] => [
  { type: "version.return", versionId: id },
  ...Object.entries(stocks).map(([plateId, stock]): WorkspaceCommand => ({
    type: "plate.setup",
    plateId,
    patch: { stock, stockSource: "assigned" },
  })),
]

export type VariantEffects = {
  /** What differs from the version, plate by plate. */
  readonly differences: readonly PlateDifference[]
  /** Whether the project's bed measure still holds; null without one. */
  readonly measure: "kept" | "redo" | null
  /** The changed plates' operations, each with the problem that stops it, if any. */
  readonly operations: readonly {
    readonly operation: Plate["operations"][number]
    readonly problem: string | null
    /** Whether it was prepared for the stock as it was, which no rule can tell still suits. */
    readonly check: boolean
  }[]
}

/**
 * Whether an operation that keeps its NC or its rates was made for another stock: an imported
 * program for its size and material, a cut whose program follows the size for its material.
 */
function madeFor(
  { source }: Plate["operations"][number],
  before: Stock | null | undefined,
  after: Stock | null | undefined
) {
  if (source.kind === "probing") return false
  if (source.kind === "contour" || source.kind === "part")
    return before?.material !== after?.material
  return JSON.stringify(before) !== JSON.stringify(after)
}

/**
 * What the variant would be, told by the rules the work itself follows: a measure holds while the
 * bed is as it was measured, an operation with an error is to redo, and one prepared for the
 * stock as it was is to check. Fails with the reason when it cannot be made.
 */
export function variantEffects(
  state: WorkspaceState,
  version: ProjectVersion,
  stocks: VariantStocks
): Result<VariantEffects> {
  const before = applyCommand(state, {
    type: "batch",
    commands: variantCommands(version, {}),
  })
  const after = applyCommand(state, {
    type: "batch",
    commands: variantCommands(version, stocks),
  })
  if (!before.ok) return before
  if (!after.ok) return after
  const { tools, project } = after.value
  const differences = plateDifferences(before.value.plates, after.value.plates)
  const operations = differences.flatMap(({ plate }) => {
    const errors = [
      ...plateDiagnostics(plate, { tools }),
      ...checkNeighbours(plate, after.value.plates, tools, kitForPlate(plate))
        .diagnostics,
    ].filter(({ severity }) => severity === "error")
    const previous = before.value.plates.find(({ id }) => id === plate.id)
    return plate.operations.map((operation) => ({
      operation,
      check: madeFor(operation, previous?.setup.stock, plate.setup.stock),
      problem:
        errors.find(
          ({ subject }) =>
            subject.kind === "operation" && subject.operationId === operation.id
        )?.message ?? null,
    }))
  })
  const record = recordOf(project.profile)
  const holds = record?.checkpoint.key === placementKey(after.value.plates)
  const measure = holds ? "kept" : "redo"
  return ok({
    differences,
    measure: record ? measure : null,
    operations,
  })
}
