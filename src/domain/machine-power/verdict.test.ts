import { describe, expect, test } from "vitest"
import { disconnectedSnapshot } from "@/machine/contract"
import type { MachineSnapshot } from "@/machine/contract"
import { POWER_OFF_REASONS, powerOffVerdict } from "./verdict"

const NOW = 1_000_000

type Overrides = {
  readonly host?: string
  readonly status?: string
  readonly job?: { readonly phase: string } | null
  readonly activity?: object | null
  readonly lockout?: string | null
  readonly telemetry?: object | null
}

/** A connected, idle machine that reported its status just now, but for `overrides`. */
function machine(overrides: Overrides = {}): MachineSnapshot {
  const { host = "z1.local", status = "connected" } = overrides
  const telemetry =
    overrides.telemetry === null
      ? null
      : {
          state: "Idle",
          spindleOn: false,
          spindleRpm: 0,
          job: null,
          receivedAt: NOW,
          ...overrides.telemetry,
        }
  return {
    ...disconnectedSnapshot(),
    connection: { status, device: status === "connected" ? { host } : null },
    job: overrides.job ?? null,
    activity: overrides.activity ?? null,
    lockout: overrides.lockout ?? null,
    telemetry,
  } as unknown as MachineSnapshot
}

describe("cutting the machine's power", () => {
  test.each(["Idle", "Alarm", "Sleep"])("is clear in %s", (state) => {
    expect(powerOffVerdict(machine({ telemetry: { state } }), NOW)).toEqual({
      kind: "clear",
    })
  })

  test.each([
    ["a job runs", { job: { phase: "running" } }, POWER_OFF_REASONS.job],
    [
      "the machine plays a program of its own",
      { telemetry: { job: { line: 1 } } },
      POWER_OFF_REASONS.job,
    ],
    [
      "an operation is in progress",
      { activity: { kind: "command" } },
      POWER_OFF_REASONS.operation,
    ],
    [
      "the spindle is on",
      { telemetry: { spindleOn: true } },
      POWER_OFF_REASONS.spindle,
    ],
    [
      "the spindle still turns",
      { telemetry: { spindleRpm: 300 } },
      POWER_OFF_REASONS.spindle,
    ],
    ["it moves", { telemetry: { state: "Run" } }, POWER_OFF_REASONS.moving],
    ["it homes", { telemetry: { state: "Home" } }, POWER_OFF_REASONS.moving],
    ["it is held", { telemetry: { state: "Hold" } }, POWER_OFF_REASONS.waiting],
    [
      "it waits for a tool",
      { telemetry: { state: "Tool" } },
      POWER_OFF_REASONS.waiting,
    ],
  ])("is refused while %s", (_case, overrides, reason) => {
    expect(powerOffVerdict(machine(overrides), NOW)).toEqual({
      kind: "refused",
      reason,
    })
  })

  test.each([
    [
      "the connection was lost during a job",
      { status: "disconnected", telemetry: null, job: { phase: "lost" } },
      POWER_OFF_REASONS.jobLost,
    ],
    [
      "nothing is connected",
      { status: "disconnected", telemetry: null },
      POWER_OFF_REASONS.notConnected,
    ],
    [
      "only the simulator is connected",
      { host: "127.0.0.1", job: { phase: "running" } },
      POWER_OFF_REASONS.simulator,
    ],
    [
      "a Stop was not confirmed",
      { lockout: "Unconfirmed", job: { phase: "running" } },
      POWER_OFF_REASONS.stopUnconfirmed,
    ],
    [
      "the status is stale",
      { telemetry: { receivedAt: NOW - 60_000 } },
      POWER_OFF_REASONS.noStatus,
    ],
  ])("is left to the user, warned, when %s", (_case, overrides, reason) => {
    expect(powerOffVerdict(machine(overrides), NOW)).toEqual({
      kind: "unknown",
      reason,
    })
  })
})
