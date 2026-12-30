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
  MachinePowerSnapshot,
  Outlet,
  PowerAction,
  PowerOutcome,
  PowerRun,
  PowerServer,
  PowerSetup,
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
})
type Stored = z.infer<typeof StoredSchema>

/** The token is kept with the server it was given for, and goes to no other. */
const SecretSchema = z.object({ origin: z.string(), token: AccessTokenSchema })

export type MachinePowerOptions = {
  /** The outlet chosen, without the token. */
  readonly settings: SettingsFile
  readonly secret: SecretStore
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
  private tokenKept = true
  private server: OutletServer | null = null
  private status: Pick<
    MachinePowerSnapshot,
    "state" | "readError" | "step" | "outcome"
  > = { state: null, readError: null, step: null, outcome: null }
  private running: Promise<PowerOutcome> | null = null
  private configuring = false
  /** Counts what makes a read under way out of date: a command, another outlet. */
  private epoch = 0
  private readonly listeners = new Set<
    (snapshot: MachinePowerSnapshot) => void
  >()

  constructor(private readonly options: MachinePowerOptions) {
    this.stored = this.readStored()
  }

  snapshot(): MachinePowerSnapshot {
    const { stored, tokenKept } = this
    return {
      configuration: stored && {
        address: stored.origin,
        outletId: stored.outletId,
        outletName: stored.outletName,
        tokenKept,
      },
      ...this.status,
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
      const stored: Stored = {
        origin: server.origin,
        outletId: outlet.id,
        outletName: outlet.name,
      }
      // The token first: an outlet is never kept with another server's token.
      if (setup.token !== null)
        this.tokenKept = await this.options.secret.save(JSON.stringify(server))
      await this.options.settings.write(
        `${JSON.stringify({ version: 1, ...stored }, null, 2)}\n`
      )
      this.stored = stored
      this.server = server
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
      this.tokenKept = true
      this.update({ state: null, readError: null, outcome: null })
      log.info("Machine power: outlet removed")
    })
  }

  async refresh(): Promise<MachinePowerSnapshot> {
    if (!this.stored || this.running) return this.snapshot()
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
    if (epoch === this.epoch) this.update(read)
    return this.snapshot()
  }

  /** Runs a command the user gave and confirmed; refused while the machine works. */
  async run({ action, acceptUnknown }: PowerRun): Promise<PowerOutcome> {
    if (this.running || this.configuring) throw busy()
    if (!this.stored) throw notConfigured()
    if (action !== "on") this.assertMayCut(acceptUnknown)
    this.epoch++
    this.running = this.perform(action)
    try {
      return await this.running
    } finally {
      this.running = null
      this.update({ step: null })
    }
  }

  /** Settles once no command runs: quitting halfway would leave the machine without power. */
  async idle(): Promise<void> {
    await this.running?.catch(() => undefined)
  }

  /** Decided here as well as in the page, whose view of the machine may be older. */
  private assertMayCut(acceptUnknown: boolean) {
    const verdict = powerOffVerdict(this.options.machine(), this.now())
    if (verdict.kind === "refused") throw new RpcError("BUSY", verdict.reason)
    if (verdict.kind === "unknown" && !acceptUnknown)
      throw new RpcError("CONFLICT", verdict.reason)
  }

  private async perform(action: PowerAction): Promise<PowerOutcome> {
    log.info(`Machine power: ${action} requested`)
    this.update({ outcome: null })
    this.options.keepAwake(true)
    try {
      const outcome = await runPowerAction(await this.outlet(), action, {
        onStep: (step) => this.update({ step }),
        onState: (state) => this.update({ state, readError: null }),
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
      this.options.keepAwake(false)
    }
  }

  private async changeConfiguration(change: () => Promise<void>) {
    if (this.running || this.configuring) throw busy()
    this.configuring = true
    this.epoch++
    try {
      await change()
    } finally {
      this.configuring = false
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
    if (this.stored) this.server ??= await this.loadServer()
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

const busy = () =>
  new RpcError("BUSY", "The outlet is being changed. Wait until it is done.")

const notConfigured = () =>
  new RpcError("NOT_FOUND", "Choose the machine's outlet in Settings › Power.")
