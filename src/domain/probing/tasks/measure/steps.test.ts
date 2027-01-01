import { describe, expect, test } from "vitest"
import { measureStep, needsProbeCheck } from "./steps"
import type { MeasureProgram } from "./sequence"

const shot = (
  plateId = "piece-1",
  touches: readonly unknown[] = []
): unknown => ({ plateId, routine: "outside-corner", touches })

const program = (shots: readonly unknown[]): MeasureProgram =>
  ({ shots, plate: { id: "piece-1" } }) as unknown as MeasureProgram

describe("measureStep", () => {
  test("identifies the current probing and its kind", () => {
    const edges = shot("piece-1", [{ wall: { cutout: null } }])
    const cutout = shot("piece-1", [
      { wall: { cutout: null } },
      { wall: { cutout: 2, plateId: "piece-3" } },
    ])
    const top = shot("piece-2")
    const current = program([edges, cutout, top])

    expect(measureStep(current, 0)).toEqual({
      kind: "edges",
      plateId: "piece-1",
    })
    expect(measureStep(current, 1)).toEqual({
      kind: "cutouts",
      plateId: "piece-3",
    })
    expect(measureStep(current, 2)).toEqual({
      kind: "top",
      plateId: "piece-2",
    })
  })

  test("returns null without a current probing", () => {
    const current = program([shot()])
    expect(measureStep(null, 0)).toBeNull()
    expect(measureStep(program([]), 0)).toBeNull()
    expect(measureStep(current, 1)).toBeNull()
    expect(measureStep(current, 2)).toBeNull()
    expect(measureStep(current, -1)).toBeNull()
    expect(measureStep(current, 0.5)).toBeNull()
    expect(measureStep(current, Number.NaN)).toBeNull()
  })
})

describe("needsProbeCheck", () => {
  test("does not ask for a check after an expected stop", () => {
    expect(needsProbeCheck("user")).toBe(false)
    expect(needsProbeCheck("changed")).toBe(false)
    expect(needsProbeCheck("refused")).toBe(false)
  })

  test("asks for a check when a program was already sent", () => {
    expect(needsProbeCheck("user", true)).toBe(false)
    expect(needsProbeCheck("changed", true)).toBe(true)
    expect(needsProbeCheck("refused", true)).toBe(true)
  })

  test("asks for a check after every other stop, including an unknown code", () => {
    expect(needsProbeCheck("job")).toBe(true)
    expect(needsProbeCheck("unknown")).toBe(true)
  })
})
