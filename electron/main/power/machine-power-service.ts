import { RpcError } from "@openspindle/rpc"
import { z } from "zod"
import { powerOffVerdict } from "../../../src/domain/machine-power/verdict"
import type { MachineSnapshot } from "../../../src/machine/contract/index.ts"
import {
  AccessTokenSchema,
  OutletIdSchema,
  serverOrigin,
} from "../../../src/platform/contract/machine-power"
import type {
  LeftOff,
  MachinePowerSnapshot,
  Outlet,
  PowerAction,
  PowerOutcome,
  PowerRun,
  PowerServer,
  PowerSetup,
  TokenStatus,
} from "../../../src/platform/contract/machine-power"
import { log } from "../diagnostics/log"
import type { SecretStore } from "../services/encrypted-secret"
import type { OutletProvider, OutletServer, PowerOutlet } from "./outlets"
import { runPowerAction } from "./power-sequence"
import type { SettingsFile } from "./settings-file"

const StoredSchema = z.object({
  origin: z.string().refine((origin) => serverOrigin(origin) === origin),
  outletId: OutletIdSchema,
  outletName: z.string().min(1).max(128),
  /** False when the token was not written to the disk. */
  tokenKept: z.boolean().default(true),
})
type Stored = z.infer<typeof StoredSchema>

/** The token is kept with the server it was given for, and goes to no other. */
const SecretSchema = z.object({ origin: z.string(), token: AccessTokenSchema })

/**
 * How long after it was told to turn off an outlet that reports being on may only be slow to
 * say so, and how long and how often it is read, nothing more, after a command it did not confirm.
 */
export const SETTLE_MS = 120_000
const WATCH_EVERY_MS = 2_000

export type MachinePowerOptions = {
  /** The outlet chosen, without the token. */
  readonly settings: SettingsFile
  readonly secret: SecretStore
  /** There from before a restart cuts the power until the outlet is read on again. */
  readonly leftOffMark: SettingsFile
  readonly provider: OutletProvider
  /** The machine as it reported itself last. */
  readonly machine: () => MachineSnapshot
  /** The computer must not sleep between turning the outlet off and on again. */
  readonly keepAwake: (awake: boolean) => void
  readonly now?: () => number
  readonly sleep?: (ms: number) => Promise<void>
}

/**
 * The outlet that powers the machine: reads it, and turns it on and off as the user asks. It
 * runs in the main process, which keeps the access token and finishes a restart whatever
 * becomes of the page. The token is read from the system's key store when first needed, so
 * nothing asks for the Keychain until an outlet is chosen.
 */
export class MachinePowerService {
  private stored: Stored | null
  private token: TokenStatus
  private server: OutletServer | null = null
  private status: Pick<
    MachinePowerSnapshot,
    "state" | "readError" | "step" | "outcome"
  > = { state: null, readError: null, step: null, outcome: null }
  private running: Promise<PowerOutcome> | null = null
  private configuring = false
  private leftOff: LeftOff | null
  /** The last change to the mark on the disk, each after the one before. */
  private marking: Promise<void> = Promise.resolve()
  /** Until then, an outlet that reports being on may not have turned off yet. */
  private onBelievedFrom = 0
  /** Counts what makes a read under way out of date: another read, a command, another outlet. */
  private epoch = 0
  /** Counts the commands and the changes of outlet, each of which ends the watch under way. */
  private generation = 0
  private readonly listeners = new Set<
    (snapshot: MachinePowerSnapshot) => void
  >()

  constructor(private readonly options: MachinePowerOptions) {
    this.stored = this.readStored()
    this.token = this.stored?.tokenKept ? "kept" : "missing"
    this.leftOff = this.readMark()
  }

  /** After a restart cut short by the end of the app: reads the outlet, and sends nothing. */
  start() {
    if (!this.stored || !this.leftOff) return
    log.warn("Machine power: a restart did not end with the outlet on")
    void this.watch(["on", "off"])
  }

  /** Whether a command runs, which closing the app would hide the end of. */
  get busy(): boolean {
    return this.running !== null
  }

  snapshot(): MachinePowerSnapshot {
    const { stored, token } = this
    return {
      configuration: stored && {
        address: stored.origin,
        outletId: stored.outletId,
        outletName: stored.outletName,
        token,
      },
      ...this.status,
      leftOff: stored && !this.running ? this.leftOff : null,
    }
  }

  subscribe(listener: (snapshot: MachinePowerSnapshot) => void): () => void {
    this.listeners.add(listener)
    listener(this.snapshot())
    return () => {
      this.listeners.delete(listener)
    }
  }

  async list(request: PowerServer): Promise<Outlet[]> {
    return this.options.provider.list(await this.serverFor(request))
  }

  async configure(setup: PowerSetup): Promise<MachinePowerSnapshot> {
    return this.changeConfiguration(async () => {
      const server = await this.serverFor(setup)
      const outlet = await this.options.provider
        .outlet(server, setup.outletId)
        .read()
      // The token first: an outlet is never kept with another server's token.
      if (setup.token !== null) await this.keepToken(server)
      const stored: Stored = {
        origin: server.origin,
        outletId: outlet.id,
        outletName: outlet.name,
        tokenKept: this.token === "kept",
      }
      await this.options.settings.write(
        `${JSON.stringify({ version: 1, ...stored }, null, 2)}\n`
      )
      this.stored = stored
      this.server = server
      this.observe(outlet.state)
      this.update({
        state: outlet.state,
        readError: null,
        outcome: null,
      })
      log.info("Machine power: outlet configured")
    })
  }

  async forget(): Promise<MachinePowerSnapshot> {
    return this.changeConfiguration(async () => {
      await this.options.secret.clear()
      await this.options.settings.clear()
      this.stored = null
      this.server = null
      this.token = "missing"
      this.update({ state: null, readError: null, outcome: null })
      log.info("Machine power: outlet removed")
    })
  }

  async refresh(): Promise<MachinePowerSnapshot> {
    if (!this.stored || this.running || this.configuring) return this.snapshot()
    const epoch = ++this.epoch
    let read: Pick<MachinePowerSnapshot, "state" | "readError">
    try {
      const { state } = await (await this.outlet()).read()
      read = { state, readError: null }
    } catch (error) {
      read = {
        state: null,
        readError: error instanceof Error ? error.message : String(error),
      }
    }
    if (epoch === this.epoch) {
      const believed = this.observe(read.state)
      const { outcome } = this.status
      this.update({
        ...read,
        outcome:
          outcome && believed ? settledOutcome(outcome, read.state) : outcome,
      })
    }
    return this.snapshot()
  }

  /**
   * Runs a command the user gave and confirmed; refused while the machine works. `signal` takes
   * it back until it is sent, and not after.
   */
  async run(
    { action, acceptUnknown }: PowerRun,
    signal?: AbortSignal
  ): Promise<PowerOutcome> {
    if (this.running || this.configuring) throw busy()
    if (!this.stored) throw notConfigured()
    if (action !== "on") this.assertMayCut(acceptUnknown)
    this.epoch++
    this.generation++
    this.running = this.perform(action, () => {
      if (signal?.aborted) throw cancelled()
      // Again, as late as can be: a job may have started while the token was read.
      if (action !== "on") this.assertMayCut(acceptUnknown)
    })
    try {
      const outcome = await this.running
      if (outcome.result !== "done")
        void this.watch([action === "off" ? "off" : "on"])
      return outcome
    } finally {
      this.running = null
      this.update({ step: null })
    }
  }

  /** Settles once no command runs: quitting halfway would leave the machine without power. */
  async idle(): Promise<void> {
    await this.running?.catch(() => undefined)
    await this.marking
  }

  /** Decided here as well as in the page, whose view of the machine may be older. */
  private assertMayCut(acceptUnknown: boolean) {
    const verdict = powerOffVerdict(this.options.machine(), this.now())
    if (verdict.kind === "refused") throw new RpcError("BUSY", verdict.reason)
    if (verdict.kind === "unknown" && !acceptUnknown)
      throw new RpcError("CONFLICT", verdict.reason)
  }

  private async perform(
    action: PowerAction,
    mayStart: () => void
  ): Promise<PowerOutcome> {
    log.info(`Machine power: ${action} requested`)
    this.update({ outcome: null })
    this.options.keepAwake(true)
    const marks = action === "restart" && this.leftOff === null
    const progress = { sent: false }
    try {
      // Everything that takes time comes before `authorize`.
      const outlet = await this.outlet()
      if (marks) await this.markLeftOff()
      const outcome = await runPowerAction(outlet, action, {
        onStep: (step) => this.update({ step }),
        authorize: () => {
          mayStart()
          progress.sent = true
          if (action !== "on") this.onBelievedFrom = this.now() + SETTLE_MS
        },
        onAccepted: (wanted) => {
          if (wanted === "on") this.onBelievedFrom = 0
        },
        onState: (state) => {
          const believed = this.observe(state)
          this.update({ state, readError: null })
          return believed
        },
        now: () => this.now(),
        sleep: this.options.sleep ?? delay,
      })
      this.update({ outcome })
      if (outcome.result === "done")
        log.info(`Machine power: ${action} confirmed by the outlet`)
      else
        log.error(
          `Machine power: ${action} ended ${outcome.result}, outlet ${outcome.state ?? "unreadable"}`
        )
      return outcome
    } finally {
      if (marks && !progress.sent) this.clearLeftOff()
      this.options.keepAwake(false)
    }
  }

  /**
   * Learns from what the outlet reports whether a restart left it off. False when it reports
   * being on but may only be slow to report that it turned off.
   */
  private observe(state: MachinePowerSnapshot["state"]): boolean {
    if (state === "off") {
      this.onBelievedFrom = 0
      if (this.leftOff) this.leftOff = "off"
    }
    if (state !== "on") return true
    if (this.now() < this.onBelievedFrom) return false
    this.clearLeftOff()
    return true
  }

  /**
   * Goes on reading an outlet that did not confirm a command, until it reports one of `wanted`
   * or `SETTLE_MS` have passed. It only reads.
   */
  private async watch(wanted: ReadonlyArray<MachinePowerSnapshot["state"]>) {
    const generation = ++this.generation
    const until = Math.max(this.onBelievedFrom, this.now() + SETTLE_MS)
    for (;;) {
      const last = this.now() >= until
      await this.refresh()
      // Without the token, reading again could only open the Keychain's question again.
      if (last || !this.server) return
      const { state } = this.status
      const believed = state !== "on" || this.now() >= this.onBelievedFrom
      if (wanted.includes(state) && believed) return
      await (this.options.sleep ?? delay)(WATCH_EVERY_MS)
      if (generation !== this.generation) return
    }
  }

  /** On the disk first: what follows cuts the power, and the app may not live to say so. */
  private async markLeftOff() {
    this.leftOff = "maybe"
    const written = this.marking.then(() =>
      this.options.leftOffMark.write("A restart of the machine is under way.\n")
    )
    this.marking = written.catch(() => undefined)
    try {
      await written
    } catch (error) {
      log.error("Machine power: the restart could not be recorded", error)
      throw new RpcError(
        "CONFLICT",
        "OpenSpindle could not write to this computer's disk, which a restart needs in case it is cut short. Free some space, or turn the machine off, then on."
      )
    }
  }

  private clearLeftOff() {
    if (!this.leftOff) return
    this.leftOff = null
    this.marking = this.marking
      .then(() => this.options.leftOffMark.clear())
      .catch((error: unknown) => {
        // The next launch reads the outlet and tries again.
        log.warn("Machine power: the restart's record was not removed", error)
      })
  }

  private readMark(): LeftOff | null {
    try {
      this.options.leftOffMark.read()
      return "maybe"
    } catch {
      return null
    }
  }

  private async keepToken(server: OutletServer) {
    const kept = await this.options.secret.save(JSON.stringify(server))
    // One kept before would come back at the next launch in place of this one.
    if (!kept) await this.options.secret.clear()
    this.token = kept ? "kept" : "session"
  }

  private async changeConfiguration(change: () => Promise<void>) {
    if (this.running || this.configuring) throw busy()
    this.configuring = true
    this.epoch++
    this.generation++
    try {
      await change()
    } finally {
      this.configuring = false
      // A read that began before the change ended may be of the outlet before.
      this.epoch++
      if (this.stored && this.leftOff) void this.watch(["on", "off"])
    }
    return this.snapshot()
  }

  private async outlet(): Promise<PowerOutlet> {
    if (!this.stored) throw notConfigured()
    const { origin, outletId } = this.stored
    const server = await this.keptServer(origin)
    return this.options.provider.outlet(server, outletId)
  }

  private async serverFor({
    address,
    token,
  }: PowerServer): Promise<OutletServer> {
    const origin = serverOrigin(address)
    if (!origin)
      throw new RpcError(
        "INVALID_PARAMS",
        "Enter the server's address, such as http://homeassistant.local:8123."
      )
    return token === null ? this.keptServer(origin) : { origin, token }
  }

  /** The server at `origin` with the token kept for it. */
  private async keptServer(origin: string): Promise<OutletServer> {
    if (this.stored && !this.server) {
      this.server = await this.loadServer()
      this.token = this.server?.origin === origin ? "kept" : "missing"
    }
    if (this.server?.origin === origin) return this.server
    throw new RpcError(
      "PERMISSION_DENIED",
      "Enter the access token of this server in Settings › Power."
    )
  }

  private async loadServer(): Promise<OutletServer | null> {
    const secret = await this.options.secret.load()
    if (secret === null) return null
    try {
      return SecretSchema.parse(JSON.parse(secret))
    } catch {
      // Neither the error nor what was read goes to the log: it may quote the token.
      log.warn("Machine power: the access token kept is unreadable")
      return null
    }
  }

  private readStored(): Stored | null {
    try {
      const stored = StoredSchema.safeParse(
        JSON.parse(this.options.settings.read())
      )
      return stored.success ? stored.data : null
    } catch {
      // Missing or unreadable: no outlet is chosen.
      return null
    }
  }

  private now(): number {
    return (this.options.now ?? Date.now)()
  }

  private update(patch: Partial<MachinePowerService["status"]>) {
    this.status = { ...this.status, ...patch }
    const snapshot = this.snapshot()
    for (const listener of this.listeners) listener(snapshot)
  }
}

const delay = (ms: number) =>
  new Promise<void>((resolve) => {
    setTimeout(resolve, ms)
  })

/** A command the outlet had not confirmed, once it reports `state` after all. */
function settledOutcome(
  outcome: PowerOutcome,
  state: PowerOutcome["state"]
): PowerOutcome {
  const { action, result } = outcome
  if (result === "done") return outcome
  // It turned off too late for the restart, which had stopped there.
  if (action === "restart" && result === "unconfirmed")
    return state === "off" ? { ...outcome, result: "left-off", state } : outcome
  if (state !== (action === "off" ? "off" : "on")) return outcome
  return { action, result: "done", state, error: null }
}

const busy = () =>
  new RpcError("BUSY", "The outlet is being changed. Wait until it is done.")

const cancelled = () => new RpcError("CANCELLED", "The request was cancelled.")

const notConfigured = () =>
  new RpcError("NOT_FOUND", "Choose the machine's outlet in Settings › Power.")
