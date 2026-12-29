import type { TFunction } from "i18next"
import {
  isFresh,
  MachineCommandSchema,
  outsideLimits,
} from "@/machine/contract"
import type {
  AvailabilityKey,
  MachineCommand,
  MachineSnapshot,
  Telemetry,
} from "@/machine/contract"
import { shownText } from "@/i18n/renderer"

type DeviceT = TFunction<"device">

/**
 * The machine's state as the Device panel and the Panel show it: the telemetry's state, or
 * why there is none yet.
 */
export function machineState(
  snapshot: Pick<MachineSnapshot, "connection">,
  telemetry: Telemetry | null
): string {
  if (snapshot.connection.device)
    return telemetry ? telemetry.state : "Waiting for status"
  return snapshot.connection.restarting ? "Restarting" : "Disconnected"
}

export function machineStateText(shown: string, t: DeviceT): string {
  if (shown === "Disconnected") return t("panel.stateDisconnected")
  if (shown === "Restarting") return t("panel.stateRestarting")
  if (shown === "Waiting for status") return t("panel.stateWaiting")
  return t(`states.${shown}`, { defaultValue: shown })
}

/** The machine's state as the workspace header words it. */
export type MachineHeadline =
  | "disconnected"
  | "connecting"
  | "ready"
  | "moving"
  | "paused"
  | "alarm"
  | "unknown"

/** What each state the firmware reports comes to; any other one is unknown, never ready. */
const HEADLINES: ReadonlyMap<string, MachineHeadline> = new Map([
  ["Disconnected", "disconnected"],
  ["Restarting", "connecting"],
  ["Idle", "ready"],
  ["Run", "moving"],
  ["Home", "moving"],
  ["Hold", "paused"],
  ["Pause", "paused"],
  // The firmware waits for the user, for a tool change among others.
  ["Wait", "paused"],
  ["Tool", "paused"],
  ["Alarm", "alarm"],
])

/** The machine's state for the header. Status that is missing or too old says nothing. */
export function machineHeadline(
  snapshot: Pick<MachineSnapshot, "connection" | "telemetry">,
  now: number
): MachineHeadline {
  if (snapshot.connection.status === "connecting") return "connecting"
  const telemetry = isFresh(snapshot.telemetry, now) ? snapshot.telemetry : null
  return HEADLINES.get(machineState(snapshot, telemetry)) ?? "unknown"
}

/**
 * Why a command is unavailable: availability decides; the schema catches out-of-range input
 * before it is sent, and the machine's limits what it would refuse. Null when it may run.
 */
export function commandReason(
  snapshot: Pick<MachineSnapshot, "availability" | "limits">,
  key: AvailabilityKey,
  action: MachineCommand | undefined,
  t: DeviceT
): string | null {
  const entry = snapshot.availability[key]
  if (!entry.allowed)
    return entry.reason ? shownText(entry.reason) : t("common.unavailable")
  if (action && !MachineCommandSchema.safeParse(action).success)
    return t("panel.rangeError")
  const outside =
    action && snapshot.limits ? outsideLimits(action, snapshot.limits) : null
  return outside && shownText(outside)
}

/** Shared display and command rules. Each page supplies its own pending state. */
export function machineControls(
  snapshot: MachineSnapshot,
  pending: boolean,
  now: number,
  t: DeviceT
) {
  const telemetry = isFresh(snapshot.telemetry, now) ? snapshot.telemetry : null
  const state = machineState(snapshot, telemetry)
  const reason = (key: AvailabilityKey, action?: MachineCommand) =>
    commandReason(snapshot, key, action, t)
  const allowed = (action: MachineCommand) =>
    !pending && reason(action.type, action) === null

  return {
    telemetry,
    name: snapshot.connection.device?.name ?? t("panel.notConnected"),
    stateText: machineStateText(state, t),
    variant: state === "Alarm" ? "destructive" : "secondary",
    reason,
    allowed,
  } as const
}
