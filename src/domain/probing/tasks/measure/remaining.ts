import type { MachineProbing } from "../../strategy"
import { measureSeconds } from "./overview"
import type { MeasureProgram } from "./sequence"

/** The time left in the programs not finished yet, s; null without a machine's pace. */
export function measureRemaining({
  forecast,
  done,
  pace,
}: {
  readonly forecast: readonly MeasureProgram[]
  readonly done: readonly MeasureProgram[]
  readonly pace: MachineProbing["pace"]
}): number | null {
  if (!pace) return null
  const left = forecast.slice(done.length)
  if (!left.length) return 0
  if (done.length > 0) return measureSeconds(left, { ...pace, calibration: 0 })
  return measureSeconds(left, pace)
}
