import { useEffect, useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import type { TFunction } from "i18next"
import {
  useWorkspace,
  useWorkspaceStore,
} from "@/app/workspace/workspace-context"
import { toast } from "@/components/ui/toast"
import { boundTool } from "@/domain/cutting/contour-operation"
import { log } from "@/app/errors/log"
import { partProblems } from "@/domain/cutting/part/placement"
import type { PartSpot } from "@/domain/cutting/part/placement"
import { placing } from "@/domain/cutting/part/setup"
import type { PartSource } from "@/domain/cutting/part/source"
import { kitForPlate } from "@/domain/fixtures/catalog"
import type { Plate } from "@/domain/plate/plate"
import { findPartSpots } from "./part-spots"

type Problem = ReturnType<typeof partProblems>[number]

/** Why a part cannot be cut where it lies, in a few words. */
export function obstructionText(
  t: TFunction<"prepare">,
  { code, name }: Problem
) {
  const reason = t(`part.obstruction.${code}`)
  return name ? t("part.obstructionBy", { reason, name }) : reason
}

/** The plate's operation `id` as a part cut from a model; null for any other. */
export function usePart(plate: Plate | null, id: string | null) {
  const { t } = useTranslation("prepare")
  const tools = useWorkspace((state) => state.tools)
  const workspace = useWorkspaceStore()
  return useMemo(() => {
    const operation = plate?.operations.find((item) => item.id === id)
    if (!plate || !operation || operation.source.kind !== "part") return null
    const { source } = operation
    const tool = boundTool(operation, source.tool, plate, tools)
    const kit = kitForPlate(plate)
    const target = { plateId: plate.id, operationId: operation.id }
    return {
      plate,
      operation,
      source,
      tool,
      diameter: tool?.diameter ?? null,
      /** Why the part cannot be cut there; null where it can. */
      obstruction: (next: PartSource) => {
        const at = placing(plate, next, tool?.id ?? null, operation)
        const problem = partProblems(at.source, at.plate, kit, tools).find(
          ({ severity }) => severity === "error"
        )
        return problem ? obstructionText(t, problem) : null
      },
      commit: (next: PartSource, toolId?: string) => {
        const change = {
          type: "operation.source" as const,
          ...target,
          source: next,
          expectedRevision: operation.revision,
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
      },
    }
  }, [plate, id, tools, workspace, t])
}
export type Part = NonNullable<ReturnType<typeof usePart>>

/** A pause before looking for places, so that a change shows at once. */
const SEARCH_DELAY = 120

/** The places still free for copies of a part; null while they are looked for, or not found out. */
export function useCopySpots(part: Part | null) {
  const tools = useWorkspace((state) => state.tools)
  const [found, setFound] = useState<{
    part: Part
    spots: readonly PartSpot[] | "failed"
  } | null>(null)
  useEffect(() => {
    if (!part) return
    const stopped = new AbortController()
    const { signal } = stopped
    const search = async () => {
      const { plate, source, tool, operation } = part
      const at = placing(plate, source, tool?.id ?? null, operation)
      try {
        // A copy's source is its own: the part itself is in its way.
        const request = { ...at, source: { ...at.source }, tools }
        const spots = await findPartSpots(request, signal)
        if (!signal.aborted) setFound({ part, spots })
      } catch (error) {
        if (signal.aborted) return
        log.error("Finding room for copies failed.", error)
        setFound({ part, spots: "failed" })
      }
    }
    const start = setTimeout(() => void search(), SEARCH_DELAY)
    return () => {
      clearTimeout(start)
      stopped.abort()
    }
  }, [part, tools])
  return found && found.part === part ? found.spots : null
}
