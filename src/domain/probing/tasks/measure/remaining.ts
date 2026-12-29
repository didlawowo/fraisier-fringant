import type { MachineProbing } from "../../strategy"
import { measureSeconds } from "./overview"
import type { MeasureProgram } from "./sequence"

/**
 * How much planned time weighs as much as what was observed, s: the pace of the first routines
 * says little of the rest, so it corrects the estimate little by little.
 */
const PRIOR = 600

/** How much longer than planned things take, after `elapsed` for what was planned as `plan`. */
const paceAfter = (elapsed: number, plan: number) =>
  (elapsed + PRIOR) / (plan + PRIOR)

/**
 * The time left in a measure, s; null without a machine's pace.
 *
 * The machine only tells its progress when a routine ends. The time since then counts down the
 * routine under way, for as long as it was expected to take; past that the machine is slower
 * than thought, and what is left grows with it. Nothing jumps when the routine then ends.
 */
export function measureRemaining({
  forecast,
  done,
  next = null,
  routines = 0,
  elapsed,
  marked,
  pace,
}: {
  readonly forecast: readonly MeasureProgram[]
  readonly done: readonly MeasureProgram[]
  /** The program to run now, or that runs, which may not be the one that was forecast. */
  readonly next?: MeasureProgram | null
  /** How many of its routines are over. */
  readonly routines?: number
  /** The time since the measure started, s. */
  readonly elapsed: number
  /** What `elapsed` was when the last routine that is over ended, s; 0 before the first. */
  readonly marked: number
  readonly pace: MachineProbing["pace"]
}): number | null {
  if (!pace) return null
  const current = next ? [next] : []
  const later = forecast.slice(done.length + current.length)
  const upcoming = [...current, ...later].at(0)
  if (!upcoming) return 0
  // The probe is measured at the tool sensor once, in the first program.
  const opening = done.length ? 0 : pace.calibration
  const total = measureSeconds([...current, ...later], pace) ?? 0
  const over = routines ? opening + pace.program + routines * pace.routine : 0
  const left = total - pace.calibration + opening - over
  const before = done.length ? (measureSeconds(done, pace) ?? 0) : 0
  const plan = before + over
  // A routine follows the one before it at once, or comes after another program's start.
  const ongoing = routines > 0 && routines < upcoming.shots.length
  const start = routines ? pace.program : opening + pace.program
  const step = Math.min(left, (ongoing ? 0 : start) + pace.routine)

  const known = paceAfter(marked, plan)
  const since = Math.max(0, elapsed - marked)
  if (since <= known * step) return known * left - since
  return paceAfter(marked + since, plan + step) * (left - step)
}
