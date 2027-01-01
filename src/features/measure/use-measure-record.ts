import { useLayoutEffect, useRef } from "react"
import {
  useWorkspace,
  useWorkspaceStore,
} from "@/app/workspace/workspace-context"
import { markProjectEdited } from "@/app/workspace/project-session"
import {
  keepRecord,
  recordOf,
  MeasureRecordSchema,
} from "@/formats/project/measure-record"
import { useStopMachine } from "@/platform/machine"
import { closeMeasure, measureStore, stopMeasure } from "./measure-store"
import type { MeasureState } from "./measure-store"
import { placementKey, recordAfter } from "./reopen"
import { probeFor } from "./use-measure-planner"

// The runner outlives the Measure tab. Record a stop even if it happened on Cut.
export function useMeasureRecord(measure: MeasureState | null) {
  const workspace = useWorkspaceStore()
  const session = useWorkspace(() => workspace.session)
  const profile = useWorkspace((state) => state.project.profile)
  const plates = useWorkspace((state) => state.plates)
  const tools = useWorkspace((state) => state.tools)
  const { mutate: stop } = useStopMachine()
  const previous = useRef({ session, profile })
  const recorded = useRef<MeasureState | null>(null)
  useLayoutEffect(() => {
    const before = previous.current
    previous.current = { session, profile }
    if (before.session !== session) {
      if (measure?.status === "running") {
        // Nothing watches its contacts any more: the program must not go on.
        if (measure.sent) stop(undefined)
        stopMeasure(measure.id, { code: "changed" })
      }
      closeMeasure()
      return
    }
    if (before.profile !== profile) {
      const record = recordOf(before.profile)
      if (record) keepRecord(profile, record)
    }
    if (
      !measure ||
      measureStore.state !== measure ||
      measure.status === "opening"
    )
      return
    if (
      measure.status === "planned" &&
      measure.followUp &&
      (measure.key !== placementKey(plates) ||
        measure.context.probe !== probeFor(plates, tools))
    ) {
      closeMeasure()
      return
    }
    if (measure.endedAt === null || recorded.current === measure) return
    recorded.current = measure
    const record = recordAfter(measure, measure.key)
    if (!record) return
    const parsed = MeasureRecordSchema.safeParse(record)
    if (!parsed.success) return
    keepRecord(profile, parsed.data)
    markProjectEdited()
  }, [session, profile, measure, plates, tools, stop])
}
