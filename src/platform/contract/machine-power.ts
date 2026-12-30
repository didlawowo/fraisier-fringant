import { z } from "zod"

/** What an outlet reports; `unavailable` when its server has no news of it. */
export const OutletStateSchema = z.enum(["on", "off", "unavailable"])
export type OutletState = z.infer<typeof OutletStateSchema>

/** An outlet as its server names it, such as `switch.workshop`. */
export const OutletIdSchema = z
  .string()
  .max(255)
  .regex(/^[a-z0-9_]+\.[a-z0-9_]+$/)

export const OutletSchema = z.strictObject({
  id: OutletIdSchema,
  name: z.string().min(1).max(128),
  state: OutletStateSchema,
})
export type Outlet = z.infer<typeof OutletSchema>

/** Printable ASCII only, as it goes in a request header. */
export const AccessTokenSchema = z
  .string()
  .max(4096)
  .regex(/^[\x21-\x7e]+$/)

/**
 * The server an address names, as `scheme://host:port`: any page's address does, so one copied
 * from a browser is fine. Null for one that is not http or https, or that carries credentials.
 */
export function serverOrigin(address: string): string | null {
  const text = address.trim()
  if (!text) return null
  const withScheme = /^[a-z][a-z0-9+.-]*:\/\//i.test(text)
    ? text
    : `http://${text}`
  try {
    const url = new URL(withScheme)
    if (url.protocol !== "http:" && url.protocol !== "https:") return null
    if (url.username || url.password || !url.hostname) return null
    return url.origin
  } catch {
    return null
  }
}

export const PowerActionSchema = z.enum(["on", "off", "restart"])
export type PowerAction = z.infer<typeof PowerActionSchema>

/**
 * What a command is doing now. A restart goes through turning off, waiting and turning on, and
 * through `reaching` while the outlet does not answer before it is turned on.
 */
export const PowerStepSchema = z.enum([
  "turning-off",
  "waiting",
  "reaching",
  "turning-on",
])
export type PowerStep = z.infer<typeof PowerStepSchema>

export const PowerOutcomeSchema = z.strictObject({
  action: PowerActionSchema,
  /**
   * `done`: the outlet reports the state asked for. `unconfirmed`: it does not, and nothing more
   * was sent. `left-off`: a restart turned it off, and it does not report being on again.
   */
  result: z.enum(["done", "unconfirmed", "left-off"]),
  /** What it reported last; null when it could not be read. */
  state: OutletStateSchema.nullable(),
  error: z.string().nullable(),
})
export type PowerOutcome = z.infer<typeof PowerOutcomeSchema>

/**
 * A restart that cut the power, or may have, and after which the outlet was not read on again:
 * `off` once it was read off, `maybe` before. It outlives the commands that follow, and the app.
 */
export const LeftOffSchema = z.enum(["off", "maybe"])
export type LeftOff = z.infer<typeof LeftOffSchema>

/**
 * The access token: `kept` encrypted on this computer, there for this `session` only when the
 * system cannot encrypt it, or `missing`, so that it must be entered again.
 */
export const TokenStatusSchema = z.enum(["kept", "session", "missing"])
export type TokenStatus = z.infer<typeof TokenStatusSchema>

/** The outlet that powers the machine. The access token never leaves the main process. */
export const MachinePowerSnapshotSchema = z.strictObject({
  configuration: z
    .strictObject({
      address: z.string(),
      outletId: OutletIdSchema,
      outletName: z.string(),
      token: TokenStatusSchema,
    })
    .nullable(),
  /** What the outlet reported last; null before it was read, or when reading it failed. */
  state: OutletStateSchema.nullable(),
  readError: z.string().nullable(),
  step: PowerStepSchema.nullable(),
  /** The last command's; null before one, and as another starts. */
  outcome: PowerOutcomeSchema.nullable(),
  /** Null too while a command runs: `step` says what becomes of the outlet then. */
  leftOff: LeftOffSchema.nullable(),
})
export type MachinePowerSnapshot = z.infer<typeof MachinePowerSnapshotSchema>

const ServerSchema = z.strictObject({
  address: z.string().min(1).max(2000),
  /** Null uses the token kept, for the server it was given for only. */
  token: AccessTokenSchema.nullable(),
})
export type PowerServer = z.infer<typeof ServerSchema>

/** The user was told that the warning of a restart that left the machine off goes, if any. */
const acceptLeftOff = z.boolean()

const PowerForgetSchema = z.strictObject({ acceptLeftOff })
export type PowerForget = z.infer<typeof PowerForgetSchema>

const PowerSetupSchema = ServerSchema.extend({
  outletId: OutletIdSchema,
  acceptLeftOff,
})
export type PowerSetup = z.infer<typeof PowerSetupSchema>

const PowerRunSchema = z.strictObject({
  action: PowerActionSchema,
  /** The user was told that the machine's state is unknown, and went on. */
  acceptUnknown: z.boolean(),
})
export type PowerRun = z.infer<typeof PowerRunSchema>

export const machinePowerMethods = {
  "power.snapshot": {
    params: z.undefined(),
    result: MachinePowerSnapshotSchema,
  },
  /** Reads the server's outlets; changes nothing. */
  "power.list": {
    params: ServerSchema,
    result: z.array(OutletSchema),
    timeoutMs: 30_000,
  },
  /** Keeps the outlet once it could be read. */
  "power.configure": {
    params: PowerSetupSchema,
    result: MachinePowerSnapshotSchema,
    timeoutMs: 30_000,
  },
  "power.forget": {
    params: PowerForgetSchema,
    result: MachinePowerSnapshotSchema,
  },
  /** Reads the outlet's state. */
  "power.refresh": {
    params: z.undefined(),
    result: MachinePowerSnapshotSchema,
    timeoutMs: 30_000,
  },
  /** Longer than a restart whose every request times out, about two minutes. */
  "power.run": {
    params: PowerRunSchema,
    result: PowerOutcomeSchema,
    timeoutMs: 240_000,
  },
} as const

export const machinePowerEvents = {
  "power.changed": {
    params: z.undefined(),
    data: MachinePowerSnapshotSchema,
  },
} as const
