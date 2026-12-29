import { useEffect, useState } from "react"

const CHANGED = "openspindle:stored-flag-changed"

/** Whether the G-code and the console show beside the program. */
export const PROGRAM_OPEN = "openspindle:job-program-open"

/** Values that stand in for the stored choices for a while; the choices stay as they are. */
const overrides = new Map<string, boolean>()

const read = (key: string) =>
  overrides.get(key) ?? localStorage.getItem(key) === "true"

/** Shows a flag as `value`, and changes only that, until it is given back with null. */
export function overrideFlag(key: string, value: boolean | null) {
  if (value === null) overrides.delete(key)
  else overrides.set(key, value)
  window.dispatchEvent(new Event(CHANGED))
}

/** A boolean choice kept across launches and shared by the components using the same key. */
export function useStoredFlag(key: string) {
  const [value, setValue] = useState(() => read(key))

  useEffect(() => {
    const sync = () => setValue(read(key))
    sync()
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
    if (overrides.has(key)) overrides.set(key, next)
    else localStorage.setItem(key, String(next))
    window.dispatchEvent(new Event(CHANGED))
  }
  return [value, setStored] as const
}
