import { describe, expect, test } from "vitest"
import { proposedSize, tradeSize } from "./trade-size"

describe("tradeSize", () => {
  test.each([
    [101, 100],
    [104, 100],
    [96, 100],
    [105, 105],
    [45.3, 45],
  ])("rounds %i mm to %i mm", (value, expected) => {
    expect(tradeSize(value)).toBe(expected)
  })

  test("never rounds a positive size to zero", () => {
    expect(tradeSize(0.1)).toBe(1)
    expect(tradeSize(1)).toBe(1)
    expect(tradeSize(4)).toBe(4)
  })
})

test("a piece the photo ends on keeps the size seen, to the millimetre", () => {
  expect(proposedSize(101.4, true)).toBe(101)
  expect(proposedSize(101.4, false)).toBe(100)
})
