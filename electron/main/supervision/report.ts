import { z } from "zod"
import type {
  JobState,
  MachineSnapshot,
} from "../../../src/machine/contract/index.ts"
import { MonitoringSchema } from "../../../src/platform/contract/supervision"
import type {
  Monitoring,
  SupervisionAlert,
} from "../../../src/platform/contract/supervision"

/** The largest report sent: servers commonly refuse bodies over 100 KB. */
export const REPORT_MAX_BYTES = 90_000
const MAX_ALERTS = 50

export type CameraStatus = "connecting" | "live" | "error" | "none"
export type CameraFrame = {
  readonly jpeg: Uint8Array
  readonly receivedAt: number
}

export type ReportInput = {
  readonly now: number
  readonly appVersion: string
  readonly snapshot: MachineSnapshot
  readonly job: JobState
  readonly camera: CameraStatus
  /** Null when no image came since the report before. */
  readonly frame: CameraFrame | null
}

const iso = (time: number) => new Date(time).toISOString()

/** The machine reports a negative number with no tool mounted. */
const mountedTool = (tool: number | null) =>
  tool !== null && tool >= 0 ? tool : null

function machineOf({ connection, telemetry }: MachineSnapshot) {
  const machine = telemetry?.machine
  return {
    connected: connection.status === "connected",
    name: connection.device?.name ?? null,
    model: connection.device?.model ?? null,
    measuredAt: telemetry ? iso(telemetry.receivedAt) : null,
    state: telemetry?.state ?? null,
    // Always millimetres: a machine that reports inches has no position here.
    position:
      machine && telemetry.units === "mm"
        ? { x: machine.x, y: machine.y, z: machine.z }
        : null,
    tool: mountedTool(telemetry?.tool ?? null),
    spindleRpm: telemetry?.spindleRpm ?? null,
    alarm: telemetry?.alarm ?? null,
  }
}

/** One report (docs/supervision.md, What is sent), as the text to post, and whether its image fitted. */
export function reportText(input: ReportInput): {
  readonly text: string
  readonly hasImage: boolean
} {
  const { now, appVersion, snapshot, job, camera, frame } = input
  const report = {
    version: 1,
    sentAt: iso(now),
    client: { name: "OpenSpindle", version: appVersion },
    machine: machineOf(snapshot),
    job: {
      id: job.id,
      name: job.name,
      phase: job.phase,
      line: job.progress?.line ?? null,
      lineCount: job.program.lineCount,
      waiting: job.wait?.reason ?? null,
      startedAt: iso(job.startedAt),
      endedAt: job.endedAt === null ? null : iso(job.endedAt),
    },
    camera,
    frame: null,
  }
  const text = JSON.stringify(report)
  if (!frame) return { text, hasImage: false }
  const withFrame = JSON.stringify({
    ...report,
    frame: {
      receivedAt: iso(frame.receivedAt),
      jpeg: Buffer.from(frame.jpeg).toString("base64"),
    },
  })
  return Buffer.byteLength(withFrame) <= REPORT_MAX_BYTES
    ? { text: withFrame, hasImage: true }
    : { text, hasImage: false }
}

const AnswerSchema = z.object({
  version: z.literal(1),
  alerts: z.array(z.unknown()),
  monitoring: MonitoringSchema.nullable().catch(null).default(null),
})

const AnswerAlertSchema = z.object({
  id: z.string().min(1).max(200),
  jobId: z.string().min(1).max(200),
  kind: z.string().min(1).max(64),
  at: z.iso.datetime({ offset: true }),
  message: z.string().max(1000).nullable().catch(null).default(null),
})

export type Answer = {
  readonly monitoring: Monitoring | null
  /** Those about the job reported; one that does not read is left out. */
  readonly alerts: readonly SupervisionAlert[]
}

/** What a server answered about a job; null when it is not an answer to a report. */
export function readAnswer(
  text: string,
  job: Pick<JobState, "id" | "name">
): Answer | null {
  let value: unknown
  try {
    value = JSON.parse(text)
  } catch {
    return null
  }
  const answer = AnswerSchema.safeParse(value)
  if (!answer.success) return null
  const alerts = answer.data.alerts.slice(0, MAX_ALERTS).flatMap((entry) => {
    const alert = AnswerAlertSchema.safeParse(entry)
    if (!alert.success || alert.data.jobId !== job.id) return []
    return [{ ...alert.data, jobName: job.name }]
  })
  return { monitoring: answer.data.monitoring, alerts }
}

/** What tells an alert from the others: a server may number those of each job from one. */
export const alertKey = ({
  jobId,
  id,
}: Pick<SupervisionAlert, "jobId" | "id">) => `${jobId} ${id}`

/** The alerts to show once an answer came: each once, and none the user has acknowledged. */
export function withNewAlerts(
  shown: readonly SupervisionAlert[],
  answered: readonly SupervisionAlert[],
  /** Their `alertKey`s. */
  acknowledged: ReadonlySet<string>
): readonly SupervisionAlert[] {
  const known = new Set([...shown.map(alertKey), ...acknowledged])
  const added = answered.filter((alert) => {
    const key = alertKey(alert)
    if (known.has(key)) return false
    known.add(key)
    return true
  })
  return added.length ? [...shown, ...added].slice(0, MAX_ALERTS) : shown
}
