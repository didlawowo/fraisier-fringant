import type {
  OutletState,
  PowerAction,
  PowerOutcome,
  PowerStep,
} from "../../../src/platform/contract/machine-power"
import type { PowerOutlet } from "./outlets"

/** How long a restart leaves the machine off, for its supplies to discharge. */
export const OFF_MS = 10_000
/** How long the outlet has to report the state asked for, and how often it is read. */
export const CONFIRM_MS = 8_000
const READ_EVERY_MS = 500

export type PowerSequenceHooks = {
  readonly onStep: (step: PowerStep) => void
  readonly onState: (state: OutletState | null) => void
  readonly now: () => number
  readonly sleep: (ms: number) => Promise<void>
}

type Turned = {
  readonly confirmed: boolean
  readonly state: OutletState | null
  readonly error: string | null
}

const messageOf = (error: unknown) =>
  error instanceof Error ? error.message : String(error)

/**
 * Sends the command once, then reads the outlet until it reports `wanted`. A command that
 * failed may have gone through all the same, so what the outlet reports decides.
 */
async function turn(
  outlet: PowerOutlet,
  wanted: "on" | "off",
  { onState, now, sleep }: PowerSequenceHooks
): Promise<Turned> {
  let commandError: string | null = null
  try {
    await outlet.turn(wanted)
  } catch (error) {
    commandError = messageOf(error)
  }
  let state: OutletState | null = null
  let readError: string | null = null
  const deadline = now() + CONFIRM_MS
  for (;;) {
    try {
      state = (await outlet.read()).state
      readError = null
    } catch (error) {
      state = null
      readError = messageOf(error)
    }
    onState(state)
    if (state === wanted) return { confirmed: true, state, error: null }
    if (now() >= deadline) break
    await sleep(READ_EVERY_MS)
  }
  return {
    confirmed: false,
    state,
    error:
      commandError ??
      readError ??
      "The outlet did not report the change in time.",
  }
}

/**
 * Runs one command the user gave. Nothing is sent twice, and a restart turns the outlet on only
 * once it reported being off: otherwise the machine may never have lost its power.
 */
export async function runPowerAction(
  outlet: PowerOutlet,
  action: PowerAction,
  hooks: PowerSequenceHooks
): Promise<PowerOutcome> {
  const outcome = (
    { state, error }: Turned,
    result: PowerOutcome["result"]
  ): PowerOutcome => ({ action, result, state, error })
  if (action !== "on") {
    hooks.onStep("turning-off")
    const off = await turn(outlet, "off", hooks)
    if (!off.confirmed) return outcome(off, "unconfirmed")
    if (action === "off") return outcome(off, "done")
    hooks.onStep("waiting")
    await hooks.sleep(OFF_MS)
  }
  hooks.onStep("turning-on")
  const on = await turn(outlet, "on", hooks)
  if (on.confirmed) return outcome(on, "done")
  return outcome(on, action === "restart" ? "left-off" : "unconfirmed")
}
