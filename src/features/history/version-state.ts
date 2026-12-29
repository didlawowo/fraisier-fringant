import type { Plate } from "@/domain/plate/plate"
import { useJobView } from "@/features/job/use-job-view"
import { useMeasure } from "@/features/measure/measure-store"
import { isUnderWay } from "@/features/job/job-phase"

/** Version edits wait until the machine job and the bed measure are no longer running. */
export function useVersionChangesDisabled(): boolean {
  const view = useJobView()
  const measure = useMeasure()
  return isUnderWay(view, measure)
}

/** Whether returning to plates could invalidate a probe survey or a probing program. */
export function hasProbingWork(plates: readonly Plate[]): boolean {
  return plates.some(
    (plate) =>
      (plate.surveys?.length ?? 0) > 0 ||
      plate.operations.some((operation) => operation.source.kind === "probing")
  )
}
