import type { Anomaly } from "@/domain/probing/tasks/measure/ingest"
import type { JobView } from "@/features/job/job-view"
import type { JobState } from "@/machine/contract"
import { progressOf } from "./contacts"
import type { Measure, MeasureStop } from "./measure-store"

/** What a running measure is decided from. */
export type Situation = {
  readonly view: JobView
  /** Whether the machine it started on is still the one connected. */
  readonly connected: boolean
  /** Whether the machine reports an alarm. */
  readonly alarm: boolean
  /** Whether the plates are still what it was planned from. */
  readonly same: boolean
  /** The Run checklist of its next program. */
  readonly ready: boolean
  readonly blocker: string | null
  /** The tool the machine holds, and the one the next program calls. */
  readonly held: number | null
  readonly called: number | null
}

export type Move =
  | {
      readonly kind: "wait"
      readonly reason: string | null
      /** The program was sent and no job of this measure is seen running it. */
      readonly unseen?: true
    }
  /** The job ended: what it found is read, and the next program planned from it. */
  | { readonly kind: "read"; readonly job: JobState; readonly outcome: string }
  /** The running job met something unexpected: the machine is stopped at once. */
  | { readonly kind: "halt"; readonly anomaly: Anomaly }
  | { readonly kind: "end"; readonly stop: MeasureStop }
  /** The next program is sent, once; `keptTool` when the probe is already measured. */
  | { readonly kind: "send"; readonly keptTool: number | null }

/**
 * What a running measure does next. It only ever sends a program after the one before completed
 * as expected, with the same machine and plates and the whole Run checklist passed.
 */
export function nextMove(measure: Measure, situation: Situation): Move {
  const { view, connected, alarm, same, ready, blocker, held, called } =
    situation
  const wait = (reason: string | null = null): Move => ({
    kind: "wait",
    reason,
  })
  const own =
    view.kind !== "idle" && view.session?.measure === measure.id ? view : null
  const unread = own && !measure.read.includes(own.job.id)
  if (measure.followUp?.kind === "check" && !connected)
    return { kind: "end", stop: { code: "connection" } }
  if (measure.followUp?.kind === "check" && !same)
    return { kind: "end", stop: { code: "changed" } }
  if (measure.sent) {
    if (unread && own.kind === "ended")
      return { kind: "read", job: own.job, outcome: own.outcome }
    // What it found before the connection was lost is kept.
    if (!connected)
      return unread
        ? { kind: "read", job: own.job, outcome: "lost" }
        : { kind: "end", stop: { code: "connection" } }
    if (!unread) return { kind: "wait", reason: null, unseen: true }
    const { anomaly } = progressOf(measure, own.job)
    return anomaly ? { kind: "halt", anomaly } : wait()
  }
  if (!connected) return { kind: "end", stop: { code: "connection" } }
  // Unlocking the machine must not be enough for the next program to leave.
  if (alarm) return { kind: "end", stop: { code: "job", message: blocker } }
  if (!same) return { kind: "end", stop: { code: "changed" } }
  if (!ready) return wait(blocker)
  // The first program measures the probe at the sensor.
  if (measure.atSensor === null) return { kind: "send", keptTool: null }
  // Its heights count from that touch, so the probe must still be there.
  if (held === null || held !== called) return wait(null)
  return { kind: "send", keptTool: called }
}
