import { RpcError } from "@openspindle/rpc"
import { z } from "zod"
import { isJobActive } from "../../../src/machine/contract/index.ts"
import type {
  JobState,
  MachineSnapshot,
} from "../../../src/machine/contract/index.ts"
import { AccessTokenSchema } from "../../../src/platform/contract/machine-power"
import type { TokenStatus } from "../../../src/platform/contract/machine-power"
import type { CameraEvent } from "../../../src/platform/contract/machine-rpc"
import { reportAddress } from "../../../src/platform/contract/supervision"
import type {
  SupervisionAlert,
  SupervisionSetup,
  SupervisionSnapshot,
} from "../../../src/platform/contract/supervision"
import { log } from "../diagnostics/log"
import type { SettingsFile } from "../power/settings-file"
import type { SecretStore } from "../services/encrypted-secret"
import { readAnswer, reportText, withNewAlerts } from "./report"
import type { CameraFrame, CameraStatus } from "./report"
import type { ReportSender, ReportTarget } from "./report-client"

const REPORT_EVERY_MS = 1_000
/** A server that refuses the token is asked less often. */
const REFUSED_EVERY_MS = 10_000
/** Without an answer for this long, nobody watches the job any more. */
const LOST_AFTER_MS = 6_000
/** The report that a job ended is sent until it is answered, this many times at most. */
const END_ATTEMPTS = 5
const END_RETRY_MS = 2_000
const CAMERA_RETRY_MS = 5_000

const StoredSchema = z.object({
  address: z.string().refine((address) => reportAddress(address) === address),
  /** False when the token was not written to the disk. */
  tokenKept: z.boolean().default(true),
})
type Stored = z.infer<typeof StoredSchema>

/** The token is kept with the server it was given for, and goes to no other. */
const SecretSchema = z.object({ origin: z.string(), token: AccessTokenSchema })
type Secret = z.infer<typeof SecretSchema>

const originOf = (address: string) => new URL(address).origin

/** One job being reported, from its first report to the one that says it ended. */
type Watch = {
  job: JobState
  readonly abort: AbortController
  /** Another job started: this one's end is reported once, without waiting for an answer. */
  superseded: boolean
  /** Ends the wait under way, if any. */
  wake: () => void
}

export type SupervisionOptions = {
  /** The server's address, without the token. */
  readonly settings: SettingsFile
  readonly secret: SecretStore
  readonly send: ReportSender
  /** Only reads: nothing here can move, pause or stop the machine. */
  readonly watchCamera: (listener: (event: CameraEvent) => void) => () => void
  readonly machine: () => MachineSnapshot
  readonly appVersion: string
  readonly onAlert: (alert: SupervisionAlert) => void
  readonly now?: () => number
}

/**
 * Tells a server of the user's choice what the machine and its camera show while a job runs, and
 * keeps the alerts it answers. It runs in the main process, which goes on whatever becomes of the
 * page, and never acts on the machine: an alert is for the user to judge.
 */
export class SupervisionService {
  private stored: Stored | null
  private token: TokenStatus
  private secret: Secret | null = null
  private configuring = false
  private status: Pick<SupervisionSnapshot, "link" | "monitoring"> = {
    link: "idle",
    monitoring: null,
  }
  private alerts: readonly SupervisionAlert[] = []
  private readonly acknowledged = new Set<string>()
  private watch: Watch | null = null
  /** The reports of one job follow those of the one before: never two requests at once. */
  private reporting: Promise<void> = Promise.resolve()
  private lastFailure: string | null = null
  private readonly listeners = new Set<
    (snapshot: SupervisionSnapshot) => void
  >()

  constructor(private readonly options: SupervisionOptions) {
    this.stored = this.readStored()
    this.token = this.stored?.tokenKept ? "kept" : "missing"
  }

  snapshot(): SupervisionSnapshot {
    const { stored, token } = this
    return {
      configuration: stored && { address: stored.address, token },
      ...this.status,
      alerts: [...this.alerts],
    }
  }

  subscribe(listener: (snapshot: SupervisionSnapshot) => void): () => void {
    this.listeners.add(listener)
    listener(this.snapshot())
    return () => {
      this.listeners.delete(listener)
    }
  }

  /** Each snapshot of the machine: a job that starts is reported until it has ended. */
  machineChanged(snapshot: MachineSnapshot) {
    const { job } = snapshot
    const watch = this.watch
    if (watch && job?.id === watch.job.id) watch.job = job
    else if (watch && isJobActive(watch.job))
      // The connection or the machine process went away with the job.
      watch.job = { ...watch.job, phase: "lost", endedAt: this.now() }
    if (watch && !isJobActive(watch.job)) watch.wake()
    if (job && isJobActive(job) && watch?.job.id !== job.id) this.begin(job)
  }

  async configure(setup: SupervisionSetup): Promise<SupervisionSnapshot> {
    return this.changeConfiguration(async () => {
      const address = reportAddress(setup.address)
      if (!address)
        throw new RpcError(
          "INVALID_PARAMS",
          "Enter the supervision server's full address, starting with http:// or https://."
        )
      const origin = originOf(address)
      if (setup.token !== null)
        await this.keepToken({ origin, token: setup.token })
      else if ((await this.readSecret())?.origin !== origin)
        throw new RpcError(
          "INVALID_PARAMS",
          "Enter the supervision server's access token."
        )
      const stored: Stored = { address, tokenKept: this.token === "kept" }
      await this.options.settings.write(
        `${JSON.stringify({ version: 1, ...stored }, null, 2)}\n`
      )
      this.stored = stored
      log.info("Supervision: server configured")
      this.restart()
    })
  }

  async forget(): Promise<SupervisionSnapshot> {
    return this.changeConfiguration(async () => {
      await this.options.secret.clear()
      await this.options.settings.clear()
      this.stored = null
      this.secret = null
      this.token = "missing"
      log.info("Supervision: server removed")
      this.restart()
    })
  }

  /** The user has seen it: it does not come back, and the server is not told. */
  acknowledge(id: string): SupervisionSnapshot {
    this.acknowledged.add(id)
    this.alerts = this.alerts.filter((alert) => alert.id !== id)
    this.emit()
    return this.snapshot()
  }

  dispose() {
    this.watch?.abort.abort()
    this.watch = null
    this.listeners.clear()
  }

  private now() {
    return (this.options.now ?? Date.now)()
  }

  private emit() {
    const snapshot = this.snapshot()
    for (const listener of [...this.listeners]) listener(snapshot)
  }

  private update(status: SupervisionSnapshot["link"], answer = this.status) {
    const { monitoring } = answer
    if (status === this.status.link && monitoring === this.status.monitoring)
      return
    this.status = { link: status, monitoring }
    this.emit()
  }

  /** With another server, or none, the job under way is reported anew. */
  private restart() {
    this.watch?.abort.abort()
    this.watch = null
    this.status = { link: "idle", monitoring: null }
    const { job } = this.options.machine()
    if (job && isJobActive(job)) this.begin(job)
  }

  private begin(job: JobState) {
    if (!this.stored) return
    const { address } = this.stored
    if (this.watch) {
      this.watch.superseded = true
      this.watch.wake()
    }
    const watch: Watch = {
      job,
      abort: new AbortController(),
      superseded: false,
      wake: () => {},
    }
    watch.abort.signal.addEventListener("abort", () => watch.wake())
    this.watch = watch
    this.reporting = this.reporting
      .then(() => this.report(watch, address))
      .catch((error: unknown) => {
        log.error("Supervision: reporting a job failed", error)
      })
      .finally(() => {
        if (this.watch !== watch) return
        this.watch = null
        this.update("idle", { link: "idle", monitoring: null })
      })
  }

  private async report(watch: Watch, address: string) {
    const { signal } = watch.abort
    const stopped = () => signal.aborted
    if (stopped()) return
    this.update("waiting", { link: "waiting", monitoring: null })
    const secret = await this.readSecret()
    if (stopped()) return
    if (secret?.origin !== originOf(address)) {
      this.update("refused")
      log.warn("Supervision: no access token for the server")
      if (isJobActive(watch.job))
        await new Promise<void>((resolve) => {
          watch.wake = resolve
        })
      return
    }
    const target: ReportTarget = { address, token: secret.token }
    log.info("Supervision: reporting a job")
    const camera = this.openCamera()
    let answeredAt = this.now()
    let attempts = 0
    try {
      for (;;) {
        const { job } = watch
        const ended = !isJobActive(job)
        const startedAt = this.now()
        const result = await this.options.send(
          target,
          reportText({
            now: startedAt,
            appVersion: this.options.appVersion,
            snapshot: this.options.machine(),
            job,
            ...camera.take(),
          }),
          signal
        )
        if (stopped()) return
        const answer =
          result.kind === "answered" ? readAnswer(result.text, job) : null
        if (answer) {
          answeredAt = this.now()
          this.lastFailure = null
          this.receive(answer.alerts)
          this.update("watched", { link: "watched", ...answer })
        } else {
          this.logFailure(failureOf(result))
          if (result.kind === "refused") this.update("refused")
          else if (this.now() - answeredAt >= LOST_AFTER_MS) this.update("lost")
        }
        if (ended) {
          attempts++
          if (answer) {
            log.info("Supervision: the end of the job was reported")
            return
          }
          if (attempts >= END_ATTEMPTS || watch.superseded) {
            log.warn("Supervision: the end of the job was not reported")
            return
          }
          await this.pause(watch, END_RETRY_MS)
          continue
        }
        const every =
          result.kind === "refused" ? REFUSED_EVERY_MS : REPORT_EVERY_MS
        await this.pause(watch, every - (this.now() - startedAt))
      }
    } finally {
      camera.close()
    }
  }

  /** Waits, unless the job ends, another starts or the reports stop meanwhile. */
  private async pause(watch: Watch, ms: number) {
    if (ms <= 0 || watch.abort.signal.aborted) return
    await new Promise<void>((resolve) => {
      const timer = setTimeout(resolve, ms)
      watch.wake = () => {
        clearTimeout(timer)
        resolve()
      }
    })
    watch.wake = () => {}
  }

  /** The camera for as long as a job is reported, opened again when it fails. */
  private openCamera() {
    let status: CameraStatus = "connecting"
    let frame: CameraFrame | null = null
    let retry: NodeJS.Timeout | null = null
    let stop = () => {}
    const open = () => {
      retry = null
      stop = this.options.watchCamera((event) => {
        if (event.kind === "frame") {
          frame = event
          return
        }
        status = event.status
        if (status !== "error" || retry) return
        retry = setTimeout(() => {
          stop()
          open()
        }, CAMERA_RETRY_MS)
      })
    }
    open()
    return {
      /** What to report now: an image goes once. */
      take: () => {
        const taken = frame
        frame = null
        const has = this.options.machine().features?.camera
        return {
          camera: has === false ? ("none" as const) : status,
          frame: taken,
        }
      },
      close: () => {
        if (retry) clearTimeout(retry)
        stop()
      },
    }
  }

  private receive(answered: readonly SupervisionAlert[]) {
    const before = this.alerts
    this.alerts = withNewAlerts(before, answered, this.acknowledged)
    const added = this.alerts.slice(before.length)
    if (!added.length) return
    log.warn(`Supervision: ${added.length} new alert(s)`)
    this.emit()
    for (const alert of added) this.options.onAlert(alert)
  }

  /** Once for a run of the same failure: a report goes every second. */
  private logFailure(failure: string) {
    if (failure !== this.lastFailure)
      log.warn(`Supervision: no answer, ${failure}`)
    this.lastFailure = failure
  }

  private async changeConfiguration(change: () => Promise<void>) {
    if (this.configuring)
      throw new RpcError("BUSY", "The settings are being saved.")
    this.configuring = true
    try {
      await change()
    } finally {
      this.configuring = false
      this.emit()
    }
    return this.snapshot()
  }

  /** Written to the disk encrypted, or kept until the app quits where it cannot be. */
  private async keepToken(secret: Secret) {
    const kept = await this.options.secret.save(JSON.stringify(secret))
    if (!kept) await this.options.secret.clear()
    this.secret = secret
    this.token = kept ? "kept" : "session"
  }

  /** Read when first needed: nothing asks for the key store until a server is set up. */
  private async readSecret(): Promise<Secret | null> {
    if (this.secret || this.token === "missing") return this.secret
    try {
      const text = await this.options.secret.load()
      if (text) this.secret = SecretSchema.parse(JSON.parse(text))
    } catch {
      log.warn("Supervision: the access token could not be read")
    }
    if (!this.secret) {
      this.token = "missing"
      this.emit()
    }
    return this.secret
  }

  private readStored(): Stored | null {
    let text: string
    try {
      text = this.options.settings.read()
    } catch {
      return null
    }
    try {
      return StoredSchema.parse(JSON.parse(text))
    } catch {
      log.warn("Supervision: the saved settings could not be read")
      return null
    }
  }
}

function failureOf(result: Awaited<ReturnType<ReportSender>>): string {
  if (result.kind === "refused") return "access token refused"
  if (result.kind === "failed") return result.cause
  return "answer not understood"
}
