import type { ActiveJobView, JobView, JobViewKind } from "./job-view"

/** What is left of a job, as last known, s. */
export type KnownLeft = {
  readonly jobId: string
  readonly seconds: number
}

const PAUSES: ReadonlySet<JobViewKind> = new Set([
  "waiting-tool",
  "waiting-review",
  "paused-before-operation",
  "paused-program",
  "held",
])

/** Whether the job waits, for a tool, a review or a resume. */
export const isPaused = (view: ActiveJobView) => PAUSES.has(view.kind)

/**
 * What is known to be left of a job: what its tracking tells while it moves, then the same all
 * through a pause, where the tracking may lose its place. Never carried to another job.
 */
export function keepLeft(
  last: KnownLeft | null,
  now: {
    readonly jobId: string
    readonly paused: boolean
    readonly seconds: number | null
  }
): KnownLeft | null {
  const { jobId, paused, seconds } = now
  const known = last?.jobId === jobId ? last : null
  if (seconds === null || (paused && known)) return known
  return { jobId, seconds }
}

/** The alarm Stop left the machine in, once a job ended stopped. */
export type StopAlarm = {
  readonly jobId: string
  /** The code it reports; null before it is seen, and once it is over. */
  readonly alarm: number | null
  /** It was cleared or gave way to another: none that comes later is the stop's. */
  readonly over: boolean
}

/** How soon after a job ended stopped the machine reports the alarm Stop leaves, ms. */
const STOP_ALARM_WITHIN = 3000

/**
 * Follows the alarm Stop leaves: the one the machine reports as a job ends stopped, with nothing
 * else reported, for as long as it stays. `at` is when the machine reported `alarm`.
 */
export function followStop(
  last: StopAlarm | null,
  view: JobView,
  alarm: number | null,
  at: number
): StopAlarm | null {
  if (view.kind !== "ended" || view.outcome !== "stopped") return null
  const { id: jobId, error, faults, endedAt } = view.job
  if (error !== null || faults.length > 0 || endedAt === null) return null
  const known =
    last?.jobId === jobId ? last : { jobId, alarm: null, over: false }
  if (known.over || alarm === known.alarm) return known
  const over = known.alarm !== null || at - endedAt > STOP_ALARM_WITHIN
  return { jobId, alarm: over ? null : alarm, over }
}

/** What a run is known by: a bed measure's programs are one, any other job its own. */
export function runKey(view: JobView, measure: string | null): string | null {
  if (measure) return measure
  if (view.kind === "idle" || view.kind === "ended") return null
  return view.session?.measure ?? view.job.id
}
