import { readFileSync } from "node:fs"
import { rm } from "node:fs/promises"
import { writeFileAtomic } from "../services/atomic-write"

/** A small text file of the app's data folder. */
export type SettingsFile = {
  /** Throws without one. */
  readonly read: () => string
  readonly write: (text: string) => Promise<void>
  readonly clear: () => Promise<void>
}

export const settingsFile = (filePath: string): SettingsFile => ({
  read: () => readFileSync(filePath, "utf8"),
  write: (text) => writeFileAtomic(filePath, text),
  clear: () => rm(filePath, { force: true }),
})
