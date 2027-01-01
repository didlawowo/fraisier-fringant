import { useMemo } from "react"
import { createAtom, useSelector } from "@tanstack/react-store"
import { useWorkspace } from "@/app/workspace/workspace-context"
import { boundTool } from "@/domain/cutting/contour-operation"
import { unconfirmedCut } from "@/domain/cutting/contour-setup"
import type { Plate } from "@/domain/plate/plate"

/** The cuts whose centre the user confirmed by eye this session: what was confirmed, per operation. */
const confirmedCentresAtom = createAtom<Readonly<Record<string, string>>>({})

export const useConfirmedCentre = (operationId: string) =>
  useSelector(confirmedCentresAtom, (centres) => centres[operationId])

export function confirmCentre(operationId: string, key: string) {
  confirmedCentresAtom.set((centres) => ({ ...centres, [operationId]: key }))
}

export function forgetCentre(operationId: string) {
  confirmedCentresAtom.set((centres) => {
    if (!(operationId in centres)) return centres
    const { [operationId]: _, ...rest } = centres
    return rest
  })
}

/** The jobs this window sent to check a centre: they cut nothing. */
const dryRunsAtom = createAtom<readonly string[]>([])

export const markDryRun = (jobId: string) =>
  dryRunsAtom.set((jobs) => [...jobs, jobId])

export const useIsDryRun = (jobId: string) =>
  useSelector(dryRunsAtom, (jobs) => jobs.includes(jobId))

/** The plate's first cut whose centre is not confirmed as it now stands; null when none is left. */
export function useUnconfirmedCut(plate: Plate | null) {
  const tools = useWorkspace((state) => state.tools)
  const centres = useSelector(confirmedCentresAtom)
  return useMemo(
    () =>
      plate &&
      unconfirmedCut(plate, centres, (operation, source) =>
        boundTool(operation, source.tool, plate, tools)
      ),
    [plate, tools, centres]
  )
}
