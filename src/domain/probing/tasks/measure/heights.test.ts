import { describe, expect, test } from "vitest"
import { slopeOf } from "./report"
import type { PieceReport, Slope } from "./report"
import {
  DEFAULT_HEIGHT_MAGNIFICATION,
  classifyHeights,
  projectHeights,
  projectOutline,
} from "./heights"
import type { HeightTouch } from "./heights"

const touch = (x: number, y: number, z: number): HeightTouch => ({
  at: [x, y],
  z,
})

/** A report with the same top calculations as reportOf, without building a world. */
function reportOfTouches(
  touches: readonly HeightTouch[],
  flatness: number | null = 0,
  slope?: Slope | null
): Pick<PieceReport, "top" | "slope"> {
  const heights = touches.map(({ z }) => z)
  const range = heights.length ? Math.max(...heights) - Math.min(...heights) : 0
  return {
    top: touches.length
      ? {
          mean: heights.reduce((sum, z) => sum + z, 0) / heights.length,
          lowest: Math.min(...heights),
          highest: Math.max(...heights),
          points: heights.length,
          touches,
          uneven: range > 0.15,
          flatness,
        }
      : null,
    slope: slope === undefined ? slopeOf({ tops: touches }) : slope,
  }
}

/** Four spread touches on z = 10 + xSlope * X + ySlope * Y. */
function plane(xSlope: number, ySlope: number): HeightTouch[] {
  return [
    touch(0, 0, 10),
    touch(100, 0, 10 + 100 * xSlope),
    touch(0, 100, 10 + 100 * ySlope),
    touch(100, 100, 10 + 100 * xSlope + 100 * ySlope),
  ]
}

describe("classifyHeights", () => {
  test("asks for four spread points before judging a top", () => {
    expect(
      classifyHeights(reportOfTouches(plane(0.01, 0).slice(0, 3))).status
    ).toBe("insufficient")
    const aligned = [
      touch(0, 0, 10),
      touch(10, 0, 10.1),
      touch(20, 0, 10.2),
      touch(30, 0, 10.3),
    ]
    expect(classifyHeights(reportOfTouches(aligned)).status).toBe(
      "insufficient"
    )
    expect(classifyHeights(reportOfTouches(plane(0.01, 0), null)).status).toBe(
      "insufficient"
    )
  })

  test("calls a range of 0.15 mm flat and a larger planar range tilted", () => {
    expect(classifyHeights(reportOfTouches(plane(0.0015, 0))).status).toBe(
      "flat"
    )
    const tilted = classifyHeights(reportOfTouches(plane(0.0016, 0)))
    expect(tilted.status).toBe("tilted")
    expect(tilted.difference).toBeCloseTo(0.16)
  })

  test("distinguishes a plane from an irregular top", () => {
    const irregular = plane(0.01, 0.01).map((point, index) =>
      index === 2 ? touch(point.at[0], point.at[1], point.z + 0.2) : point
    )
    const result = classifyHeights(reportOfTouches(irregular, 0.06))
    expect(result.status).toBe("irregular")
    expect(result.side).toBeNull()
    expect(
      classifyHeights(reportOfTouches(plane(0.01, 0.01), 0.05)).status
    ).toBe("tilted")
  })

  test("names all four high sides from the rising axes", () => {
    expect(classifyHeights(reportOfTouches(plane(0.01, 0))).side).toBe("right")
    expect(classifyHeights(reportOfTouches(plane(-0.01, 0))).side).toBe("left")
    expect(classifyHeights(reportOfTouches(plane(0, 0.01))).side).toBe("back")
    expect(classifyHeights(reportOfTouches(plane(0, -0.01))).side).toBe("front")
  })

  test("names all four high corners when both directions count", () => {
    expect(classifyHeights(reportOfTouches(plane(0.01, 0.01))).side).toBe(
      "right-back"
    )
    expect(classifyHeights(reportOfTouches(plane(-0.01, 0.01))).side).toBe(
      "left-back"
    )
    expect(classifyHeights(reportOfTouches(plane(0.01, -0.01))).side).toBe(
      "right-front"
    )
    expect(classifyHeights(reportOfTouches(plane(-0.01, -0.01))).side).toBe(
      "left-front"
    )
  })

  test("counts a direction at half the other slope", () => {
    expect(classifyHeights(reportOfTouches(plane(0.01, 0.004))).side).toBe(
      "right"
    )
    expect(classifyHeights(reportOfTouches(plane(0.01, 0.005))).side).toBe(
      "right-back"
    )
  })
})

describe("projectHeights", () => {
  test("a tilted top's outline goes through the touches on its corners", () => {
    const touches = plane(0.002, 0.001)
    const size = { value: 100, measured: true }
    const report = {
      ...reportOfTouches(touches),
      estimate: {
        centre: [50, 50],
        corner: [0, 0],
        turn: 0,
        width: size,
        depth: size,
      },
    } as unknown as PieceReport
    const [frontLeft, frontRight, backLeft, backRight] = projectHeights(touches)
    projectOutline(report).top?.forEach(([x, y], index) => {
      const { point } = [frontLeft, frontRight, backRight, backLeft][index]
      expect(x).toBeCloseTo(point[0])
      expect(y).toBeCloseTo(point[1])
    })
  })

  test("magnifies only the relief and keeps every touch and its height", () => {
    const touches = [touch(0, 0, 10), touch(100, 50, 10.2)]
    const one = projectHeights(touches, 1)
    const forty = projectHeights(touches, 40)
    expect(forty).toHaveLength(2)
    expect(forty[0]?.point).toEqual(one[0]?.point)
    expect(forty[1]?.base).toEqual(one[1]?.base)
    expect(forty[1]?.point[1]).toBeCloseTo((one[1]?.point[1] ?? 0) - 0.2 * 39)
    expect(forty[1]?.height).toBe(10.2)
    expect(projectHeights(touches)).toEqual(
      projectHeights(touches, DEFAULT_HEIGHT_MAGNIFICATION)
    )
  })
})
