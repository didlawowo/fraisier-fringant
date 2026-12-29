import { describe, expect, test } from "vitest"
import { measureRemaining } from "./remaining"
import type { MeasureProgram } from "./sequence"

const program = (routines: number): MeasureProgram =>
  ({
    shots: Array.from({ length: routines }, () => ({})),
    plate: {},
  }) as unknown as MeasureProgram

const pace = { calibration: 10, program: 20, routine: 3 }

describe("measureRemaining", () => {
  test("counts only programs left and calibration only before the first", () => {
    const forecast = [program(1), program(2), program(0)]
    expect(
      measureRemaining({
        forecast,
        done: [],
        elapsed: 0,
        marked: 0,
        pace,
      })
    ).toBe(79)
    expect(
      measureRemaining({
        forecast,
        done: [forecast[0]],
        elapsed: 33,
        marked: 33,
        pace,
      })
    ).toBe(46)
    expect(
      measureRemaining({
        forecast,
        done: forecast,
        elapsed: 79,
        marked: 79,
        pace,
      })
    ).toBe(0)
    expect(
      measureRemaining({
        forecast,
        done: [...forecast, program(1)],
        elapsed: 102,
        marked: 102,
        pace,
      })
    ).toBe(0)
  })

  test("has no estimate without a pace and no time for no programs", () => {
    expect(
      measureRemaining({
        forecast: [],
        done: [],
        elapsed: 0,
        marked: 0,
        pace,
      })
    ).toBe(0)
    expect(
      measureRemaining({
        forecast: [program(1)],
        done: [],
        elapsed: 0,
        marked: 0,
        pace: undefined,
      })
    ).toBeNull()
  })

  test("counts down through a routine, and grows only once one takes too long", () => {
    const forecast = [program(2), program(2)]
    const base = { forecast, done: [], next: forecast[0], pace }

    expect(
      measureRemaining({ ...base, routines: 0, elapsed: 20, marked: 0 })
    ).toBe(42)
    expect(
      measureRemaining({ ...base, routines: 0, elapsed: 33, marked: 0 })
    ).toBe(29)
    expect(
      measureRemaining({ ...base, routines: 1, elapsed: 33, marked: 33 })
    ).toBe(29)
    expect(
      measureRemaining({ ...base, routines: 0, elapsed: 60, marked: 0 })
    ).toBeCloseTo((29 * 660) / 633)
    expect(
      measureRemaining({ ...base, routines: 1, elapsed: 60, marked: 60 })
    ).toBeCloseTo((29 * 660) / 633)
  })
})
