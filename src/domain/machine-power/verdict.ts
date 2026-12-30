import {
  isFresh,
  isJobActive,
  isSimulator,
} from "../../machine/contract/index.ts"
import type { MachineSnapshot } from "../../machine/contract/index.ts"

/**
 * Whether the machine's power may be cut now. `refused` when the app knows that the machine
 * works; `unknown` when it cannot tell, which the user accepts knowingly: a machine that no
 * longer answers is what cutting its power is for.
 */
export type PowerOffVerdict =
  | { readonly kind: "clear" }
  | { readonly kind: "unknown"; readonly reason: string }
  | { readonly kind: "refused"; readonly reason: string }

/** Written in English as the machine's own reasons are, and shown in the page's language. */
export const POWER_OFF_REASONS = {
  jobLost:
    "The connection was lost during a job: the machine may still be moving with its spindle on. Look at it through a camera before cutting its power.",
  notConnected:
    "OpenSpindle is not connected to the machine and cannot tell whether it is moving. Look at it through a camera before cutting its power.",
  simulator:
    "OpenSpindle is connected to the simulator and cannot tell whether the real machine is moving. Look at it through a camera before cutting its power.",
  stopUnconfirmed:
    "The machine did not confirm the last Stop and may still be moving. Look at it through a camera before cutting its power.",
  noStatus:
    "The machine no longer reports its status and may still be moving. Look at it through a camera before cutting its power.",
  job: "A job is in progress. Use Stop first: cutting the power now could damage the tool, the probe or the piece.",
  operation:
    "An operation is in progress on the machine. Wait for it to end or use Stop before cutting its power.",
  spindle:
    "The spindle is turning. Stop it before cutting the machine's power.",
  moving: "The machine is moving. Use Stop before cutting its power.",
  waiting:
    "The machine is paused in the middle of its work. Use Stop before cutting its power.",
} as const

const unknown = (reason: string): PowerOffVerdict => ({
  kind: "unknown",
  reason,
})
const refused = (reason: string): PowerOffVerdict => ({
  kind: "refused",
  reason,
})

/** A job the connection was lost in, or whose end the machine never confirmed. */
function jobInterrupted({ job }: Pick<MachineSnapshot, "job">): boolean {
  return (
    isJobActive(job) || job?.phase === "lost" || job?.phase === "unverified"
  )
}

/**
 * `snapshot.availability` does not decide this: it says what may be sent over the connection to
 * the machine, and refuses everything without one, when cutting the power is of most use.
 */
export function powerOffVerdict(
  snapshot: Pick<
    MachineSnapshot,
    "connection" | "job" | "telemetry" | "activity" | "lockout"
  >,
  now: number
): PowerOffVerdict {
  const { connection, job, telemetry, activity, lockout } = snapshot
  if (connection.device && isSimulator(connection.device))
    return unknown(POWER_OFF_REASONS.simulator)
  if (connection.status !== "connected")
    return unknown(
      jobInterrupted(snapshot)
        ? POWER_OFF_REASONS.jobLost
        : POWER_OFF_REASONS.notConnected
    )
  // Before the job, which goes on until the machine confirms the Stop: with a Stop that does not
  // get through, the power is what is left.
  if (lockout) return unknown(POWER_OFF_REASONS.stopUnconfirmed)
  if (isJobActive(job)) return refused(POWER_OFF_REASONS.job)
  if (activity) return refused(POWER_OFF_REASONS.operation)
  if (!isFresh(telemetry, now)) return unknown(POWER_OFF_REASONS.noStatus)
  // A halted controller has aborted its player: the progress it still reports is the abort's.
  if (telemetry.job && telemetry.state !== "Alarm")
    return refused(POWER_OFF_REASONS.job)
  if (telemetry.spindleOn === true || (telemetry.spindleRpm ?? 0) > 0)
    return refused(POWER_OFF_REASONS.spindle)
  switch (telemetry.state) {
    case "Run":
    case "Home":
      return refused(POWER_OFF_REASONS.moving)
    case "Hold":
    case "Pause":
    case "Wait":
    case "Tool":
      return refused(POWER_OFF_REASONS.waiting)
    case "Idle":
    case "Alarm":
    case "Sleep":
      return { kind: "clear" }
  }
}
