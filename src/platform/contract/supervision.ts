import { z } from "zod"
import { AccessTokenSchema, TokenStatusSchema } from "./machine-power"

/**
 * The full address reports are posted to, path included: which server watches the machine, and
 * where it takes reports, is the user's choice. Null for one that is not http or https, or that
 * carries credentials.
 */
export function reportAddress(address: string): string | null {
  const text = address.trim()
  if (!/^https?:\/\//i.test(text) || text.length > 2048) return null
  try {
    const url = new URL(text)
    if (url.username || url.password || !url.hostname) return null
    url.hash = ""
    return url.href
  } catch {
    return null
  }
}

/** What the server watches now; null when it does not say, or says something newer. */
export const MonitoringSchema = z.enum([
  "waiting-reference",
  "watching",
  "blind",
  "off",
])
export type Monitoring = z.infer<typeof MonitoringSchema>

/** The alerts the app names itself; any other reads as a problem. */
const NAMED_ALERTS = [
  "part-moved",
  "camera-silent",
  "machine-frozen",
  "tool-lost",
] as const
export const alertName = (kind: string) =>
  NAMED_ALERTS.find((name) => name === kind) ?? "other"

export const SupervisionAlertSchema = z.strictObject({
  id: z.string().min(1).max(200),
  jobId: z.string().min(1).max(200),
  jobName: z.string(),
  /** One the app names itself, or any other the server adds. */
  kind: z.string().min(1).max(64),
  at: z.iso.datetime({ offset: true }),
  message: z.string().max(1000).nullable(),
})
export type SupervisionAlert = z.infer<typeof SupervisionAlertSchema>

/**
 * `idle`: no job runs, so nothing is sent. `waiting`: no answer yet, but not for long. `watched`:
 * the server answers. `lost`: it has not for several seconds. `refused`: it refuses the token.
 * `disconnected`: the machine went away during the job, which may go on without being reported.
 */
export const SupervisionLinkSchema = z.enum([
  "idle",
  "waiting",
  "watched",
  "lost",
  "refused",
  "disconnected",
])
export type SupervisionLink = z.infer<typeof SupervisionLinkSchema>

export const SupervisionSnapshotSchema = z.strictObject({
  configuration: z
    .strictObject({ address: z.string(), token: TokenStatusSchema })
    .nullable(),
  link: SupervisionLinkSchema,
  monitoring: MonitoringSchema.nullable(),
  /** Those the user has not acknowledged, oldest first; they outlive their job. */
  alerts: z.array(SupervisionAlertSchema),
})
export type SupervisionSnapshot = z.infer<typeof SupervisionSnapshotSchema>

export type AlertReference = Pick<SupervisionAlert, "id" | "jobId">

export const SupervisionSetupSchema = z.strictObject({
  address: z.string().max(2048),
  /** Null keeps the token already given for the same server. */
  token: AccessTokenSchema.nullable(),
})
export type SupervisionSetup = z.infer<typeof SupervisionSetupSchema>

export const supervisionMethods = {
  "supervision.snapshot": {
    params: z.undefined(),
    result: SupervisionSnapshotSchema,
    timeoutMs: 15_000,
  },
  // Long: the system may ask the user before it opens its key store.
  "supervision.configure": {
    params: SupervisionSetupSchema,
    result: SupervisionSnapshotSchema,
    timeoutMs: 120_000,
  },
  "supervision.forget": {
    params: z.undefined(),
    result: SupervisionSnapshotSchema,
    timeoutMs: 15_000,
  },
  "supervision.acknowledge": {
    params: SupervisionAlertSchema.pick({ id: true, jobId: true }),
    result: SupervisionSnapshotSchema,
    timeoutMs: 15_000,
  },
} as const

export const supervisionEvents = {
  "supervision.changed": {
    params: z.undefined(),
    data: SupervisionSnapshotSchema,
  },
} as const
