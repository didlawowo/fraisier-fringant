import { describe, expect, test } from "vitest"
import type { StockOutline, StockRectangle } from "./footprint"
import { cutoutHandles, dragCutoutHandle, moveCutout } from "./cutout-handles"

const stock = (cutouts: StockRectangle[]): StockOutline => ({
  width: 100,
  depth: 100,
  cutouts,
})

const cut: StockRectangle = { x: 10, y: 10, width: 20, depth: 20 }

describe("cutoutHandles", () => {
  test("places four side handles and four corner handles", () => {
    expect(cutoutHandles(cut)).toEqual([
      { handle: "left", x: 10, y: 20 },
      { handle: "right", x: 30, y: 20 },
      { handle: "front", x: 20, y: 10 },
      { handle: "back", x: 20, y: 30 },
      { handle: "front-left", x: 10, y: 10 },
      { handle: "front-right", x: 30, y: 10 },
      { handle: "back-left", x: 10, y: 30 },
      { handle: "back-right", x: 30, y: 30 },
    ])
  })
})

describe("dragCutoutHandle", () => {
  test("keeps the opposite side and the other dimension fixed", () => {
    expect(
      dragCutoutHandle(stock([cut]), 0, "right", { x: 40, y: 20 })
    ).toEqual({ x: 10, y: 10, width: 30, depth: 20 })
    expect(
      dragCutoutHandle(stock([cut]), 0, "front-left", { x: 5, y: 5 })
    ).toEqual({ x: 5, y: 5, width: 25, depth: 25 })
  })

  test("keeps the opposite corner fixed for every corner handle", () => {
    expect(
      dragCutoutHandle(stock([cut]), 0, "front-right", { x: 40, y: 5 })
    ).toEqual({ x: 10, y: 5, width: 30, depth: 25 })
    expect(
      dragCutoutHandle(stock([cut]), 0, "back-left", { x: 5, y: 40 })
    ).toEqual({ x: 5, y: 10, width: 25, depth: 30 })
    expect(
      dragCutoutHandle(stock([cut]), 0, "back-right", { x: 40, y: 40 })
    ).toEqual({ x: 10, y: 10, width: 30, depth: 30 })
    expect(dragCutoutHandle(stock([cut]), 0, "back", { x: 20, y: 40 })).toEqual(
      { x: 10, y: 10, width: 20, depth: 30 }
    )
  })

  test("stops at the stock edges and snaps a side within 1 mm", () => {
    expect(
      dragCutoutHandle(stock([cut]), 0, "right", { x: 99.5, y: 20 })
    ).toEqual({ x: 10, y: 10, width: 90, depth: 20 })
    expect(
      dragCutoutHandle(stock([cut]), 0, "left", { x: 0.5, y: 20 })
    ).toEqual({ x: 0, y: 10, width: 30, depth: 20 })
  })

  test("stops at 1 mm and at the stock's edges", () => {
    const drag = (handle: "right" | "front", x: number, y: number) =>
      dragCutoutHandle(stock([cut]), 0, handle, { x, y })
    expect(drag("right", 0, 20).width).toBe(1)
    expect(drag("right", 150, 20).width).toBe(90)
    expect(drag("front", 20, -50)).toEqual({ ...cut, y: 0, depth: 30 })
  })

  test("does not flip or automatically enlarge a small cutout", () => {
    const small = { x: 10, y: 10, width: 0.5, depth: 20 }
    expect(
      dragCutoutHandle(stock([small]), 0, "right", { x: 10, y: 20 })
    ).toEqual(small)
    expect(
      dragCutoutHandle(stock([small]), 0, "front", { x: 20, y: 5 })
    ).toEqual({ x: 10, y: 5, width: 0.5, depth: 25 })
    expect(
      dragCutoutHandle(stock([small]), 0, "right", { x: 20, y: 20 })
    ).toEqual({ x: 10, y: 10, width: 10, depth: 20 })
  })

  test("may overlap another cutout, as an L-shaped opening does", () => {
    const other = { x: 25, y: 10, width: 10, depth: 40 }
    expect(
      dragCutoutHandle(stock([cut, other]), 0, "right", { x: 32, y: 20 })
    ).toEqual({ x: 10, y: 10, width: 22, depth: 20 })
  })

  test("returns the original cutout for a non-finite target", () => {
    expect(
      dragCutoutHandle(stock([cut]), 0, "right", { x: NaN, y: 20 })
    ).toEqual(cut)
    expect(
      dragCutoutHandle(stock([cut]), 0, "right", { x: 40, y: Infinity })
    ).toEqual(cut)
  })

  test("rounds the result to the micrometre", () => {
    expect(
      dragCutoutHandle(stock([cut]), 0, "right", { x: 30.12349, y: 20 })
    ).toEqual({ x: 10, y: 10, width: 20.123, depth: 20 })
  })
})

describe("moveCutout", () => {
  test("translates without changing the size", () => {
    expect(moveCutout(stock([cut]), 0, { dx: 5, dy: -2 })).toEqual({
      x: 15,
      y: 8,
      width: 20,
      depth: 20,
    })
  })

  test("snaps a moving cutout to the stock edges", () => {
    expect(moveCutout(stock([cut]), 0, { dx: 69.5, dy: 0 })).toEqual({
      x: 80,
      y: 10,
      width: 20,
      depth: 20,
    })
    expect(moveCutout(stock([cut]), 0, { dx: -9.5, dy: 0 })).toEqual({
      x: 0,
      y: 10,
      width: 20,
      depth: 20,
    })
    expect(moveCutout(stock([cut]), 0, { dx: 0, dy: 69.5 })).toEqual({
      x: 10,
      y: 80,
      width: 20,
      depth: 20,
    })
    expect(moveCutout(stock([cut]), 0, { dx: 0, dy: -9.5 })).toEqual({
      x: 10,
      y: 0,
      width: 20,
      depth: 20,
    })
  })

  test("stops at the edges, and snaps whichever way it moves", () => {
    const move = (x: number, dx: number) =>
      moveCutout(stock([{ ...cut, x }]), 0, { dx, dy: 0 }).x
    expect(move(10, -500)).toBe(0)
    expect(move(10, 500)).toBe(80)
    expect(move(0, 0.5)).toBe(0)
  })

  test("returns the original cutout for a non-finite offset", () => {
    expect(moveCutout(stock([cut]), 0, { dx: Infinity, dy: 0 })).toEqual(cut)
    expect(moveCutout(stock([cut]), 0, { dx: 0, dy: NaN })).toEqual(cut)
  })
})
