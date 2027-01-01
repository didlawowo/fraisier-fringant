import type { PhotoTiming, Shooting } from "./bed-picture"

/** What photographing the bed is at: a photo, parking the spindle after the last, or reading them. */
export function photoStage({ done, total, assembling }: Shooting) {
  if (assembling) return "assembling"
  return done < total ? "photo" : "parking"
}

/**
 * About how many seconds the photos under way still take: each of those left like those taken, or
 * before the first, as the last time they were. Null while there is nothing to tell it from.
 */
export function photoSecondsLeft(
  { done, total }: { readonly done: number; readonly total: number },
  { startedAt, photoAt }: PhotoTiming,
  lastTook: number | null,
  now: number
): number | null {
  const whole = done ? ((photoAt - startedAt) / done) * total : lastTook
  if (whole === null || !Number.isFinite(whole)) return null
  return Math.max(1, Math.ceil((startedAt + whole - now) / 1000))
}
