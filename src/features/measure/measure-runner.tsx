import { useMeasureRecord } from "./use-measure-record"
import { useEffect, useMemo } from "react"
import { log } from "@/app/errors/log"
import {
  useCompiledPlate,
  useWorkspace,
} from "@/app/workspace/workspace-context"
import { useRunChecklist, useRunJob } from "@/features/job/job-hooks"
import { useCompiledProgramCheck } from "@/features/job/program-check"
import { useJobView } from "@/features/job/use-job-view"
import { firstToolChange } from "@/machine/contract"
import {
  useFreshTelemetry,
  useMachineSnapshot,
  useStopMachine,
} from "@/platform/machine"
import { afterJob, progressOf } from "./contacts"
import {
  changeMeasure,
  measureStore,
  placementKey,
  stopMeasure,
  useMeasure,
} from "./measure-store"
import type { Measure } from "./measure-store"
import { nextMove } from "./next-move"
import { useMeasurePlanner } from "./use-measure-planner"

/** How long the next program may wait for the Run checklist before the measure ends, ms. */
const PATIENCE = 20_000
/** How long a program that was sent may have no job this window sees before the measure ends, ms. */
const UNSEEN_PATIENCE = 60_000

/**
 * Plans the measure that was asked for, and follows the one the user started from the Measure tab,
 * whatever tab shows: `nextMove` decides, this does it.
 */
export function MeasureRunner() {
  const measure = useMeasure()
  const status = measure?.status
  useMeasureRecord(measure)
  useMeasurePlanner(
    status === "opening" || (measure?.status === "planned" && !measure.followUp)
  )
  if (measure?.status === "stopped") return <Halted measure={measure} />
  if (measure?.status !== "running") return null
  return <Runner key={measure.id} measure={measure} />
}

/** A measure stopped here while its program was being sent: the machine is stopped too. */
function Halted({ measure }: { measure: Measure }) {
  const view = useJobView()
  const { mutate } = useStopMachine()
  const live =
    view.kind !== "idle" &&
    view.kind !== "ended" &&
    view.session?.measure === measure.id
  useEffect(() => {
    if (live) mutate(undefined)
  }, [live, mutate])
  return null
}

function Runner({ measure }: { measure: Measure }) {
  const { id, next, sent } = measure
  const view = useJobView()
  const tools = useWorkspace((state) => state.tools)
  const plates = useWorkspace((state) => state.plates)
  const { connection } = useMachineSnapshot()
  const telemetry = useFreshTelemetry()
  const held = telemetry?.tool ?? null
  const alarm = telemetry?.state === "Alarm"
  const program = next && !sent ? next.plate : null
  const compiled = useCompiledPlate(program)
  const check = useCompiledProgramCheck(compiled)
  const checklist = useRunChecklist(program, compiled, check, true)
  const runJob = useRunJob()
  const stop = useStopMachine()
  const called = useMemo(
    () => compiled && firstToolChange(compiled.program.source),
    [compiled]
  )
  const same = useMemo(
    () => placementKey(plates) === measure.key,
    [plates, measure.key]
  )
  const move = nextMove(measure, {
    view,
    connected:
      connection.status === "connected" && connection.id === measure.connection,
    same,
    ready: compiled !== null && checklist.ready,
    blocker: checklist.blocker,
    held,
    called,
  })

  useEffect(() => {
    // Decided on a measure that changed since: nothing is done twice, a program least of all.
    if (measureStore.state !== measure) return
    switch (move.kind) {
      case "wait":
        return
      case "end":
        log.warn("bed measure ended", { stop: move.stop.code })
        stopMeasure(id, move.stop)
        return
      case "halt": {
        log.warn("bed measure stopped the machine", {
          anomaly: move.anomaly.code,
        })
        if (view.kind !== "idle") {
          const { world, atSensor } = progressOf(measure, view.job)
          changeMeasure(id, (current) => ({ ...current, world, atSensor }))
        }
        stop.mutate(undefined)
        stopMeasure(id, { code: "anomaly", anomaly: move.anomaly })
        return
      }
      case "read": {
        const after = afterJob(measure, move.job, move.outcome)
        log.info("bed measure program ended", {
          outcome: move.outcome,
          status: after.status,
          stop: after.stop?.code ?? null,
          programs: after.done.length,
        })
        changeMeasure(id, () => after)
        return
      }
      case "send":
        if (!program || !compiled) return
        changeMeasure(id, (current) => ({ ...current, sent: true }))
        log.info("bed measure program sent", {
          routines: next?.shots.length ?? 0,
        })
        runJob.start(
          program,
          compiled,
          tools,
          move.keptTool,
          undefined,
          undefined,
          {
            id,
            failed: (error) =>
              stopMeasure(id, { code: "refused", reason: error.message }),
          }
        )
    }
    // One decision per change of what it is made from.
  }, [measure, move.kind, view])

  const waiting = !sent && move.kind === "wait"
  const reason = move.kind === "wait" ? move.reason : null
  useEffect(() => {
    if (!waiting) return
    const timer = window.setTimeout(
      () =>
        stopMeasure(
          id,
          alarm
            ? { code: "job", message: reason }
            : { code: "refused", reason: reason ?? "" }
        ),
      PATIENCE
    )
    return () => window.clearTimeout(timer)
  }, [waiting, reason, alarm, id])

  const unseen = move.kind === "wait" && move.unseen === true
  useEffect(() => {
    if (!unseen) return
    const timer = window.setTimeout(() => {
      log.warn("bed measure lost sight of its job")
      stopMeasure(id, { code: "job", message: null })
    }, UNSEEN_PATIENCE)
    return () => window.clearTimeout(timer)
  }, [unseen, id])
  return null
}
