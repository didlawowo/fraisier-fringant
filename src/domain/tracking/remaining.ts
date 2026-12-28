/** The time a job has taken, and what is left of its plan. */
export type Remaining = {
  /** Time spent outside pauses, s. */
  readonly elapsed: number
  /** Time left, s; null when the plan's duration is unknown. */
  readonly remaining: number | null
  /** When the plan should end, epoch ms; null with no remaining time. */
  readonly endsAt: number | null
}

export type RemainingInput = {
  /** When the job started, epoch ms. */
  readonly startedAt: number
  /** The current time, epoch ms. */
  readonly now: number
  /** Time spent paused, including a pause in progress, ms. */
  readonly pausedMs: number
  /** Where the machine is in the plan, s. */
  readonly planTime: number
  /** The plan's full duration, s; null or absent when it is unknown. */
  readonly planDuration?: number | null
}

const CORRECTION_AFTER = 60
const MIN_PACE = 0.5
const MAX_PACE = 3

/**
 * The elapsed time and the time left in a plan. Before enough plan time has passed, the remaining
 * time is the plan's own remainder; after that, the observed pace corrects it, within safe bounds.
 */
export function remainingOf({
  startedAt,
  now,
  pausedMs,
  planTime,
  planDuration,
}: RemainingInput): Remaining {
  const elapsed = Math.max(0, (now - startedAt - pausedMs) / 1000)
  const unknown: Remaining = { elapsed, remaining: null, endsAt: null }
  if (
    planDuration === null ||
    planDuration === undefined ||
    !Number.isFinite(planDuration) ||
    planDuration <= 0 ||
    !Number.isFinite(planTime)
  )
    return unknown

  const left = Math.max(0, planDuration - planTime)
  if (left === 0) return { elapsed, remaining: 0, endsAt: now }

  let pace = 1
  if (planTime >= CORRECTION_AFTER)
    pace = Math.min(MAX_PACE, Math.max(MIN_PACE, elapsed / planTime))
  const remaining = left * pace
  return { elapsed, remaining, endsAt: now + remaining * 1000 }
}
