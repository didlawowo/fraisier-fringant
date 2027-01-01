import { describe, expect, test } from "vitest"
import { boxModel } from "../fixtures/definitions"
import type { FixtureInstance } from "../fixtures/definitions"
import { restOnStop, snapStockToStops, stockStops } from "./stock-stops"
import type { StockStop } from "./stock-stops"

function screw(
  id: string,
  x: number,
  y: number,
  width = 10,
  depth = 10
): FixtureInstance {
  return {
    id,
    definition: {
      id: `definition-${id}`,
      name: "Screw",
      kind: "other",
      color: "#888888",
      defaultEnabled: true,
      defaultPosition: [x, y, 0],
      defaultRotation: [0, 0, 0],
      model: boxModel(width, depth, 10),
    },
    enabled: true,
    position: [x, y, 0],
    rotation: [0, 0, 0],
    fromPhoto: true,
  }
}

const square = [
  [0, 0],
  [100, 0],
  [100, 80],
  [0, 80],
] as const

const stop = (x: number, y: number): StockStop => ({
  id: "stop",
  name: "Screw",
  center: [x, y],
  radius: 2.5,
})

describe("stockStops", () => {
  test("keeps only photo-placed other fixtures with a screw-sized footprint", () => {
    const small = screw("small", 10, 10, 6, 14)
    const thin = screw("thin", 10, 10, 5, 10)
    const large = screw("large", 20, 20, 15, 10)
    const clamp = {
      ...screw("clamp", 30, 30),
      definition: {
        ...screw("clamp", 30, 30).definition,
        kind: "clamp" as const,
      },
    }
    const unchecked = { ...screw("unchecked", 40, 40), fromPhoto: false }
    const disabled = { ...screw("disabled", 50, 50), enabled: false }
    expect(
      stockStops([small, thin, large, clamp, unchecked, disabled]).map(
        ({ id }) => id
      )
    ).toEqual(["small"])
  })
})

describe("snapStockToStops", () => {
  test("moves the nearest side onto the shank, outside the stock", () => {
    const result = snapStockToStops(square, [0, 0], [stop(50, -5)], 5)
    expect(result[0]).toBe(0)
    expect(result[1]).toBeCloseTo(-2.5)
  })

  test("does not snap to a screw beyond a side's endpoints", () => {
    expect(snapStockToStops(square, [0, 0], [stop(120, -5)], 5)).toEqual([0, 0])
  })

  test("snaps a turned contour along its own normal", () => {
    const angle = Math.PI / 6
    const rotate = ([x, y]: readonly [number, number]) => {
      const dx = x - 50
      const dy = y - 40
      return [
        50 + dx * Math.cos(angle) - dy * Math.sin(angle),
        40 + dx * Math.sin(angle) + dy * Math.cos(angle),
      ] as const
    }
    const [x, y] = rotate([50, -5])
    const result = snapStockToStops(square.map(rotate), [0, 0], [stop(x, y)], 5)
    expect(result[0]).toBeCloseTo(2.5 * Math.sin(angle))
    expect(result[1]).toBeCloseTo(-2.5 * Math.cos(angle))
  })

  test("solves two non-parallel sides together", () => {
    const result = snapStockToStops(
      square,
      [0, 0],
      [stop(50, -5), stop(-5, 40)],
      5
    )
    expect(result[0]).toBeCloseTo(-2.5)
    expect(result[1]).toBeCloseTo(-2.5)
  })

  test("lets the nearest of two parallel sides win", () => {
    const result = snapStockToStops(
      square,
      [0, 0],
      [stop(50, -5), stop(50, 84)],
      5
    )
    expect(result[0]).toBe(0)
    expect(result[1]).toBeCloseTo(1.5)
  })

  test("returns a finite unchanged move for a degenerate contour", () => {
    const degenerate = [
      [0, 0],
      [0, 0],
      [0, 0],
      [0, 0],
    ] as const
    expect(snapStockToStops(degenerate, [3, 4], [stop(0, -5)], 5)).toEqual([
      3, 4,
    ])
  })
})

test("rests on a shank only along the axis the stock moves on", () => {
  const below = [stop(50, -5)]
  const onX = restOnStop(square, [0.04, 0], below, 5, [true, false])
  expect(onX).toBeNull()
  const onY = restOnStop(square, [0, 0.04], below, 5, [false, true])
  expect(onY).toEqual({ delta: [0, -2.5], stop: below[0] })
})
