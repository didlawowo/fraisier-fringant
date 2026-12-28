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
    expect(measureRemaining({ forecast, done: [], pace })).toBe(79)
    expect(measureRemaining({ forecast, done: [forecast[0]], pace })).toBe(46)
    expect(measureRemaining({ forecast, done: forecast, pace })).toBe(0)
    expect(
      measureRemaining({ forecast, done: [...forecast, program(1)], pace })
    ).toBe(0)
  })

  test("has no estimate without a pace and no time for no programs", () => {
    expect(measureRemaining({ forecast: [], done: [], pace })).toBe(0)
    expect(
      measureRemaining({ forecast: [program(1)], done: [], pace: undefined })
    ).toBeNull()
  })
})
