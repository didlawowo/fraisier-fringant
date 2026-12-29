import { describe, expect, test } from "vitest"
import {
  disconnectedSnapshot,
  MACHINE_STATES,
  TELEMETRY_FRESH_MS,
} from "@/machine/contract"
import type { Telemetry } from "@/machine/contract"
import { machineHeadline } from "./machine-controls"

const NOW = 1_000_000
const HEADLINES = {
  Idle: "ready",
  Run: "moving",
  Home: "moving",
  Hold: "paused",
  Pause: "paused",
  Wait: "paused",
  Tool: "paused",
  Alarm: "alarm",
  Sleep: "unknown",
} as const

const makeTelemetry = (state: string, receivedAt = NOW) =>
  ({ state, receivedAt }) as Telemetry

const connectedSnapshot = (
  telemetry: Telemetry | null
): ReturnType<typeof disconnectedSnapshot> => {
  const snapshot = disconnectedSnapshot()
  return {
    ...snapshot,
    connection: {
      ...snapshot.connection,
      status: "connected",
      device: { name: "Z1", host: "192.0.2.1", port: 2222, model: "Z1" },
    },
    telemetry,
  }
}

describe("machineHeadline", () => {
  test("reports disconnected and connecting states", () => {
    const snapshot = disconnectedSnapshot()
    const connecting = {
      ...snapshot,
      connection: { ...snapshot.connection, status: "connecting" as const },
    }
    const restarting = {
      ...snapshot,
      connection: { ...snapshot.connection, restarting: true },
    }
    expect(machineHeadline(snapshot, NOW)).toBe("disconnected")
    expect(machineHeadline(connecting, NOW)).toBe("connecting")
    expect(machineHeadline(restarting, NOW)).toBe("connecting")
  })

  test("covers every machine state", () => {
    expect(Object.keys(HEADLINES).sort()).toEqual([...MACHINE_STATES].sort())
  })

  test.each(Object.entries(HEADLINES))(
    "maps %s telemetry to %s",
    (state, headline) => {
      expect(
        machineHeadline(connectedSnapshot(makeTelemetry(state)), NOW)
      ).toBe(headline)
    }
  )

  test("reports unknown without telemetry", () => {
    expect(machineHeadline(connectedSnapshot(null), NOW)).toBe("unknown")
  })

  test("enforces the telemetry freshness boundary", () => {
    const atLimit = connectedSnapshot(
      makeTelemetry("Idle", NOW - TELEMETRY_FRESH_MS)
    )
    const tooOld = connectedSnapshot(
      makeTelemetry("Idle", NOW - TELEMETRY_FRESH_MS - 1)
    )
    expect(machineHeadline(atLimit, NOW)).toBe("ready")
    expect(machineHeadline(tooOld, NOW)).toBe("unknown")
  })

  test("reports an unknown firmware state as unknown", () => {
    expect(
      machineHeadline(connectedSnapshot(makeTelemetry("Future")), NOW)
    ).toBe("unknown")
  })
})
