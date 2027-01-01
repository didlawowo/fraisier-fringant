import { useMemo } from "react"
import {
  useWorkspace,
  useWorkspaceStore,
} from "@/app/workspace/workspace-context"
import { toast } from "@/components/ui/toast"
import { kitForPlate } from "@/domain/fixtures/catalog"
import { boundTool } from "@/domain/cutting/contour-operation"
import { checkNeighbours } from "@/domain/cutting/neighbours"
import { dryRun } from "@/domain/cutting/dry-run"
import { runPlate } from "@/features/job/run-plate"
import { centreKey } from "@/domain/cutting/contour-setup"
import type { ContourSource } from "@/domain/cutting/source"
import {
  diagnosticOperation,
  error,
  operationSubject,
} from "@/domain/diagnostics"
import type { Plate } from "@/domain/plate/plate"

/** The key of one of a contour's own problems (`extra`), in lists and in the 3D view. */
export const contourExtraKey = (index: number) => `contour-extra-${index}`

export function useContour(plate: Plate | null, id: string | null) {
  const tools = useWorkspace((state) => state.tools)
  const plates = useWorkspace((state) => state.plates)
  const workspace = useWorkspaceStore()
  return useMemo(() => {
    const operation = plate?.operations.find((op) => op.id === id)
    if (!plate || !operation || operation.source.kind !== "contour") return null
    const source = operation.source
    const tool = boundTool(operation, source.tool, plate, tools)
    const kit = kitForPlate(plate)
    const plan = dryRun(plate, operation, tools, kit, plates)
    const extra = checkNeighbours(plate, plates, tools, kit).diagnostics.filter(
      (d) => diagnosticOperation(d) === operation.id
    )
    const subject = operationSubject(operation.id)
    if (!plan.ok) extra.push(error("dry-run", plan.error, { subject }))
    else
      for (const mark of plan.value.marks) {
        if (mark.reason)
          extra.push(
            error("dry-mark", mark.reason, {
              subject,
              places: [{ kind: "point", at: mark.at }],
            })
          )
      }
    function commit(next: ContourSource, toolId?: string) {
      const target = { plateId: plate!.id, operationId: operation!.id }
      const change = {
        type: "operation.source" as const,
        ...target,
        source: next,
        expectedRevision: operation!.revision,
      }
      const result = workspace.dispatch(
        toolId
          ? {
              type: "batch",
              commands: [
                change,
                {
                  type: "operation.tools",
                  ...target,
                  tools: new Map([[next.tool, toolId]]),
                },
              ],
            }
          : change
      )
      if (!result.ok) toast.error(result.error)
      return result.ok
    }
    return {
      plate,
      /** As it runs: with the clamps of other plates that hold it. */
      run: runPlate(plate, plates, tools),
      operation,
      source,
      tool,
      extra,
      plan: plan.ok ? plan.value : null,
      key: centreKey(plate, source, tool),
      commit,
    }
  }, [plate, id, plates, tools, workspace])
}
export type Contour = NonNullable<ReturnType<typeof useContour>>
