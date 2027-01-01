import { Store, useSelector } from "@tanstack/react-store"
import { needsProbeCheck } from "@/domain/probing/tasks/measure/steps"

const KEY = "openspindle:probe-to-check"

/**
 * Whether the probe must be looked at before anything measures again: after an alarm, an
 * unexpected contact or a lost connection, until the user says it was. It is the machine's
 * probe, not a project's: closing the result, another project or a restart leaves it asked for.
 *
 * Kept as needed from the moment a measure runs: the app may close before knowing how it ends.
 */
const probeToCheck = new Store(localStorage.getItem(KEY) === "true")

function setProbeToCheck(value: boolean) {
  localStorage.setItem(KEY, String(value))
  probeToCheck.setState(() => value)
}

export const measureRuns = () => localStorage.setItem(KEY, "true")
export const measureEnded = (stopCode: string | null, sent: boolean) =>
  setProbeToCheck(stopCode !== null && needsProbeCheck(stopCode, sent))
export const probeWasSeen = () => setProbeToCheck(false)
export const isProbeToCheck = () => probeToCheck.state
export const useProbeToCheck = () => useSelector(probeToCheck)
