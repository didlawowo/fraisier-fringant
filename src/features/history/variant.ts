import { plateDiagnostics } from "@/app/workspace/diagnostics"
import type { Plate } from "@/domain/plate/plate"
import type { Tool } from "@/domain/tools/tool"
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
import { runPlate } from "@/features/job/run-plate"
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
  /** The changed plates' operations and those they stop on the others, each with the problem that stops it, if any. */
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
    return before?.material !== after?.material || before?.name !== after?.name
  return machinedOf(before) !== machinedOf(after)
}

/** What of a stock a program is made for: its name tells brass from aluminium, its colour nothing. */
const machinedOf = (stock: Stock | null | undefined) =>
  JSON.stringify(
    stock && [
      stock.material,
      stock.name,
      stock.width,
      stock.depth,
      stock.height,
      stock.cutouts ?? [],
    ]
  )

/** What stops each of a plate's operations, with the other plates around it, as when it runs. */
function problemsOf(
  selected: Plate,
  plates: readonly Plate[],
  tools: readonly Tool[]
): ReadonlyMap<string, string> {
  const { plate, neighbours } = runPlate(selected, plates, tools)
  const problems = new Map<string, string>()
  for (const { severity, subject, message } of [
    ...plateDiagnostics(plate, { tools }),
    ...neighbours,
  ])
    if (
      severity === "error" &&
      subject.kind === "operation" &&
      !problems.has(subject.operationId)
    )
      problems.set(subject.operationId, message)
  return problems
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
  const changed = new Set(differences.map(({ plate }) => plate.id))
  const affected = changed.size ? after.value.plates : []
  const operations = affected.flatMap((plate) => {
    const problems = problemsOf(plate, after.value.plates, tools)
    const previous = before.value.plates.find(({ id }) => id === plate.id)
    const all = plate.operations.map((operation) => ({
      operation,
      check: madeFor(operation, previous?.setup.stock, plate.setup.stock),
      problem: problems.get(operation.id) ?? null,
    }))
    if (changed.has(plate.id)) return all
    // A plate that stays as it is only has to be told of what the others newly stop on it.
    if (!problems.size || !previous) return []
    const known = problemsOf(previous, before.value.plates, before.value.tools)
    return all.filter(
      ({ operation: { id }, problem }) => problem && !known.has(id)
    )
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
