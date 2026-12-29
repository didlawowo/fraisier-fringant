import { useEffect, useState } from "react"

const CHANGED = "openspindle:stored-flag-changed"

/** Whether the G-code and the console show beside the program. */
export const PROGRAM_OPEN = "openspindle:job-program-open"

/** A boolean choice kept across launches and shared by the components using the same key. */
export function useStoredFlag(key: string) {
  const [value, setValue] = useState(() => localStorage.getItem(key) === "true")

  useEffect(() => {
    const sync = () => setValue(localStorage.getItem(key) === "true")
    const onStorage = (event: StorageEvent) => {
      if (event.key === key) sync()
    }
    window.addEventListener("storage", onStorage)
    window.addEventListener(CHANGED, sync)
    return () => {
      window.removeEventListener("storage", onStorage)
      window.removeEventListener(CHANGED, sync)
    }
  }, [key])

  const setStored = (next: boolean) => {
    localStorage.setItem(key, String(next))
    window.dispatchEvent(new Event(CHANGED))
  }
  return [value, setStored] as const
}
