import { describe, expect, test } from "vitest"
import type { ViewerPlate } from "./viewer-input"
import {
  cutoutAt,
  cutoutHandlePositions,
  nearestCutoutHandle,
  stockLocalPoint,
} from "./cutout-interaction"
import { stockTurned } from "@/domain/plate/stock-turn"
import { defaultCutout } from "@/domain/stock/cutout-handles"

const plate = {
  stock: {
    id: "stock",
    name: "Stock",
    material: "Wood",
    width: 100,
    depth: 80,
    height: 5,
    color: "#888888",
    cutouts: [{ x: 10, y: 10, width: 20, depth: 20 }],
  },
  stockAnchor: [10, 20, 2],
  stockTurn: 5,
} as ViewerPlate

describe("cutout interaction geometry", () => {
  test("puts all eight handles on the turned stock top", () => {
    const handles = cutoutHandlePositions(plate, 0)
    expect(handles).toHaveLength(8)
    const turned = stockTurned({
      stock: plate.stock!,
      stockAnchor: plate.stockAnchor,
      stockTurn: plate.stockTurn,
    })
    expect(handles[0].position).toEqual([...turned([20, 40]), 7.2])
    const dragged = { x: 0, y: 0, width: 5, depth: 5 }
    const shown = cutoutHandlePositions(plate, 0, dragged)
    expect(shown[0].position).toEqual([...turned([10, 22.5]), 7.2])
    expect(cutoutHandlePositions(plate, 4)).toEqual([])
  })

  test("finds a cutout after bringing the bed point into the stock frame", () => {
    const turned = stockTurned({
      stock: plate.stock!,
      stockAnchor: plate.stockAnchor,
      stockTurn: plate.stockTurn,
    })
    const [x, y] = turned([20, 30])
    expect(cutoutAt(plate, { x, y })).toBe(0)
    expect(stockLocalPoint(plate, { x, y })).toEqual({ x: 10, y: 10 })
    expect(cutoutAt(plate, { x: 0, y: 0 })).toBeNull()
    const cut = plate.stock!.cutouts![0]
    for (const [dx, dy] of [
      [-1, 5],
      [cut.width + 1, 5],
      [5, -1],
      [5, cut.depth + 1],
    ]) {
      const outside = turned([10 + cut.x + dx, 20 + cut.y + dy])
      expect(cutoutAt(plate, { x: outside[0], y: outside[1] })).toBeNull()
    }
  })

  test("picks the nearest handle in screen pixels", () => {
    const handles = cutoutHandlePositions(plate, 0)
    const at = { x: 100, y: 100 }
    const project = (position: readonly number[]) => ({
      x: position[0],
      y: position[1],
    })
    expect(nearestCutoutHandle(handles, at, project, 1000)).not.toBeNull()
    expect(nearestCutoutHandle(handles, at, project, 0)).toBeNull()
  })

  test("centres a new cutout in the largest visible material rectangle", () => {
    expect(
      defaultCutout({
        width: 100,
        depth: 80,
        cutouts: [{ x: 20, y: 0, width: 40, depth: 80 }],
      })
    ).toEqual({ x: 70, y: 20, width: 20, depth: 40 })
    expect(defaultCutout({ width: 100, depth: 80 })).toEqual({
      x: 25,
      y: 20,
      width: 50,
      depth: 40,
    })
  })
})
