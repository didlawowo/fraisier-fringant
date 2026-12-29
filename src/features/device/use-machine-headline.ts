import { useEffect, useState } from "react"
import { useMachineSnapshot } from "@/platform/machine"
import { machineHeadline } from "./machine-controls"

/** The machine's state in a word, read again each second: a status that stops arriving grows old without any new snapshot. */
export function useMachineHeadline() {
  const snapshot = useMachineSnapshot()
  const [, tick] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => tick((count) => count + 1), 1000)
    return () => window.clearInterval(timer)
  }, [])
  return machineHeadline(snapshot, Date.now())
}
