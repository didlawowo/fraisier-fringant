import { describe, expect, test } from "vitest"
import { remainingOf } from "./remaining"
import type { RemainingInput } from "./remaining"

const reading = (overrides: Partial<RemainingInput> = {}) =>
  remainingOf({
    startedAt: 0,
    now: 10_000,
    pausedMs: 0,
    planTime: 30,
    planDuration: 100,
    ...overrides,
  })

describe("remainingOf", () => {
  test("elapsed excludes pauses and never goes backwards", () => {
    expect(
      reading({ startedAt: 1_000, now: 11_000, pausedMs: 2_000 }).elapsed
    ).toBe(8)
    expect(reading({ startedAt: 1_000, now: 500 }).elapsed).toBe(0)
    expect(reading({ pausedMs: 20_000 }).elapsed).toBe(0)
  })

  test("the plan remainder is corrected only after 60 plan seconds", () => {
    expect(reading()).toEqual({
      elapsed: 10,
      remaining: 70,
      endsAt: 80_000,
    })
    expect(reading({ now: 120_000, planTime: 60, planDuration: 120 })).toEqual({
      elapsed: 120,
      remaining: 120,
      endsAt: 240_000,
    })
    expect(reading({ now: 6_000, planTime: 60 }).remaining).toBe(20)
    expect(reading({ now: 600_000, planTime: 60 }).remaining).toBe(120)
  })

  test("a pause in progress moves the end without changing the remainder", () => {
    const paused = reading({ now: 100_000, pausedMs: 20_000 })
    const stillPaused = reading({ now: 110_000, pausedMs: 30_000 })
    expect(paused).toEqual({
      elapsed: 80,
      remaining: 70,
      endsAt: 170_000,
    })
    expect(stillPaused.remaining).toBe(paused.remaining)
    expect(stillPaused.endsAt).toBe(180_000)

    expect(
      reading({ now: 150_000, pausedMs: 30_000, planTime: 60 })
    ).toMatchObject({ remaining: 80, endsAt: 230_000 })
    expect(
      reading({ now: 160_000, pausedMs: 40_000, planTime: 60 })
    ).toMatchObject({ remaining: 80, endsAt: 240_000 })
  })

  test("the end and an unknown plan duration have explicit results", () => {
    expect(reading({ now: 100_000, planTime: 100 })).toMatchObject({
      remaining: 0,
      endsAt: 100_000,
    })
    expect(reading({ now: 100_000, planTime: 120 })).toMatchObject({
      remaining: 0,
      endsAt: 100_000,
    })
    for (const planDuration of [
      undefined,
      null,
      0,
      -1,
      Number.NaN,
      Number.POSITIVE_INFINITY,
    ]) {
      const result = reading({ planDuration })
      expect(result.remaining).toBeNull()
      expect(result.endsAt).toBeNull()
    }
    expect(reading({ planTime: Number.NaN }).remaining).toBeNull()
  })
})
