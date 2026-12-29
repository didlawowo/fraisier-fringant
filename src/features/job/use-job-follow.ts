import { useEffect } from "react"
import { useMutationState } from "@tanstack/react-query"
import { Store, useSelector } from "@tanstack/react-store"
import { useJobTracking } from "@/app/job/tracking-store"
import type { JobTracking } from "@/app/job/tracking-store"
import { remainingOf } from "@/domain/tracking/remaining"
import { useMeasure } from "@/features/measure/measure-store"
import type { RunRequest } from "@/machine/contract"
import { useMachineSnapshot } from "@/platform/machine"
import { followStop, isPaused, keepLeft, runKey } from "./job-follow"
import type { KnownLeft, StopAlarm } from "./job-follow"
import type { ActiveJobView } from "./job-view"
import { useJobView } from "./use-job-view"
import { PROGRAM_OPEN, overrideFlag } from "./use-stored-flag"

/** What this window remembers of the machine's job, whatever tab shows. */
const store = new Store<{
  readonly left: KnownLeft | null
  readonly stop: StopAlarm | null
  /** The programs this window sent, the ones without a session (a dry run) too. */
  readonly sent: ReadonlySet<string>
}>({ left: null, stop: null, sent: new Set<string>() })

/** The job's elapsed and remaining time, as its tracking tells them now; null before it plays. */
export function timingOf(view: ActiveJobView, tracking: JobTracking | null) {
  const { job, session } = view
  if (!job.progress) return null
  const tracked = session && tracking?.jobId === job.id ? tracking : null
  const estimate = tracked?.state.estimate
  const known =
    estimate && (estimate.status === "locked" || estimate.status === "waiting")
  // The player's elapsed clock already spans program parts. Use its reading
  // instead of counting upload time or extrapolating during a hold.
  return remainingOf({
    startedAt: job.startedAt,
    now: job.startedAt + job.progress.elapsedSeconds * 1000,
    pausedMs: 0,
    planTime: known ? estimate.time : Number.NaN,
    planDuration: tracked?.index.duration,
  })
}

/** What is left of the job, s, and whether it is held there by a pause; null when unknown. */
export function useJobLeft(view: ActiveJobView, seconds: number | null) {
  const last = useSelector(store, ({ left }) => left)
  const paused = isPaused(view)
  if (!paused) return { seconds, paused }
  const kept = keepLeft(last, { jobId: view.job.id, paused, seconds })
  return { seconds: kept?.seconds ?? null, paused }
}

/** Whether this window sent the program of a job. */
export const useSentHere = (jobId: string | null) =>
  useSelector(store, ({ sent }) => jobId !== null && sent.has(jobId))

/** The alarm the last stopped job left the machine in; null when there is none. */
export const useStopAlarm = () => useSelector(store, ({ stop }) => stop)

/** Follows the job from the header, which every tab keeps. */
export function useJobFollow() {
  const view = useJobView()
  const measure = useMeasure()
  const tracking = useJobTracking()
  const { telemetry } = useMachineSnapshot()
  const sent = useMutationState({
    filters: { mutationKey: ["machine", "run"] },
    select: ({ state }) =>
      (state.variables as RunRequest | undefined)?.id ?? null,
  })
  useEffect(() => {
    store.setState((state) => {
      const ids = sent.filter((id) => id !== null && !state.sent.has(id))
      const left =
        view.kind === "idle"
          ? null
          : keepLeft(state.left, {
              jobId: view.job.id,
              paused: isPaused(view),
              seconds: timingOf(view, tracking)?.remaining ?? null,
            })
      return {
        left,
        stop: followStop(
          state.stop,
          view,
          telemetry?.state === "Alarm" ? telemetry.alarm : null,
          telemetry?.receivedAt ?? 0
        ),
        sent: ids.length
          ? new Set([...state.sent, ...ids.filter((id) => id !== null)])
          : state.sent,
      }
    })
  }, [view, tracking, telemetry, sent])

  const run = runKey(view, measure?.status === "running" ? measure.id : null)
  // Each run starts with the G-code closed; opened meanwhile, it is for that run only.
  useEffect(() => {
    if (run === null) return
    overrideFlag(PROGRAM_OPEN, false)
    return () => overrideFlag(PROGRAM_OPEN, null)
  }, [run])
}
