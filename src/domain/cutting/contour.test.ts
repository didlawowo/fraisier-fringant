import { describe, expect, it } from "vitest"
import { planContour } from "./contour"
import type {
  ContourInput,
  ContourMove,
  ContourPlan,
  ContourShape,
} from "./contour"

const circle: ContourShape = { kind: "circle", center: [4, -3], radius: 20 }
const rectangle: ContourShape = {
  kind: "rectangle",
  min: [-12, 3],
  max: [28, 33],
  cornerRadius: 5,
}
const input: ContourInput = {
  shape: circle,
  keep: "inside",
  toolDiameter: 4,
  topZ: 2,
  thickness: 8,
  overcut: 0.4,
  depthPerPass: 3,
  safeZ: 9,
  cutFeed: 450,
  plungeFeed: 100,
  tabs: { count: 0, width: 0, height: 0 },
}

function plan(overrides: Partial<ContourInput> = {}): ContourPlan {
  const result = planContour({ ...input, ...overrides })
  if (!result.ok) throw new Error(result.error)
  return result.value
}

function angleOf(move: Extract<ContourMove, { kind: "arc" }>): number {
  const a = Math.atan2(
    move.from[1] - move.center[1],
    move.from[0] - move.center[0]
  )
  const b = Math.atan2(move.to[1] - move.center[1], move.to[0] - move.center[0])
  const sweep = move.clockwise ? a - b : b - a
  return ((sweep % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
}

function xyLength(move: ContourMove): number {
  if (move.kind === "arc")
    return (
      angleOf(move) *
      Math.hypot(move.from[0] - move.center[0], move.from[1] - move.center[1])
    )
  return Math.hypot(move.to[0] - move.from[0], move.to[1] - move.from[1])
}

function sample(
  move: ContourMove,
  fraction: number
): readonly [number, number, number] {
  const z = move.from[2] + fraction * (move.to[2] - move.from[2])
  if (move.kind !== "arc")
    return [
      move.from[0] + fraction * (move.to[0] - move.from[0]),
      move.from[1] + fraction * (move.to[1] - move.from[1]),
      z,
    ]
  const [x, y] = move.center
  const dx = move.from[0] - x
  const dy = move.from[1] - y
  const angle =
    Math.atan2(dy, dx) + (move.clockwise ? -1 : 1) * fraction * angleOf(move)
  const r = Math.hypot(dx, dy)
  return [x + r * Math.cos(angle), y + r * Math.sin(angle), z]
}

/** Signed distance to the desired shape, not to the generated toolpath. */
function signedDistance(shape: ContourShape, x: number, y: number): number {
  if (shape.kind === "circle")
    return Math.hypot(x - shape.center[0], y - shape.center[1]) - shape.radius
  const [loX, loY] = shape.min
  const [hiX, hiY] = shape.max
  const r = shape.cornerRadius ?? 0
  const dx = Math.abs(x - (loX + hiX) / 2) - (hiX - loX) / 2 + r
  const dy = Math.abs(y - (loY + hiY) / 2) - (hiY - loY) / 2 + r
  return (
    Math.hypot(Math.max(dx, 0), Math.max(dy, 0)) +
    Math.min(Math.max(dx, dy), 0) -
    r
  )
}

describe("planContour", () => {
  it.each([
    { shape: circle, keep: "inside" },
    { shape: circle, keep: "outside" },
    { shape: rectangle, keep: "inside" },
    { shape: rectangle, keep: "outside" },
    { shape: { ...rectangle, cornerRadius: 0 }, keep: "inside" },
    { shape: { ...rectangle, cornerRadius: 2 }, keep: "outside" },
  ] as const)(
    "offsets the whole contour on every pass ($keep, $shape.kind)",
    ({ shape, keep }) => {
      const result = plan({
        shape,
        keep,
        tabs: { count: 3, width: 5, height: 2 },
      })
      const expected = keep === "inside" ? 2 : -2
      let previous = result.start
      let distance = 0
      for (const move of result.moves) {
        expect(move.from).toEqual(previous)
        previous = move.to
        if (move.kind === "rapid") continue
        if (move.kind === "arc") {
          expect(
            Math.hypot(
              move.from[0] - move.center[0],
              move.from[1] - move.center[1]
            )
          ).toBeCloseTo(
            Math.hypot(
              move.to[0] - move.center[0],
              move.to[1] - move.center[1]
            ),
            8
          )
          expect(angleOf(move)).toBeGreaterThan(0)
          expect(angleOf(move)).toBeLessThanOrEqual(Math.PI / 2 + 1e-9)
        }
        distance += xyLength(move)
        for (let i = 0; i <= 12; i++) {
          const [x, y] = sample(move, i / 12)
          expect(signedDistance(shape, x, y)).toBeCloseTo(expected, 3)
        }
      }
      expect(distance).toBeCloseTo(
        2 * result.perimeter * result.passDepths.length,
        7
      )
    }
  )

  it("limits stepdown and exactly reaches the bottom plus overcut", () => {
    const result = plan()
    expect(result.passDepths).toEqual([-1, -4, -6.4])
    expect(result.reachedZ).toBe(input.topZ - input.thickness - input.overcut)
    let previous = input.topZ
    for (const z of result.passDepths) {
      expect(previous - z).toBeLessThanOrEqual(input.depthPerPass)
      previous = z
    }
    expect(Math.min(...result.moves.map((move) => move.to[2]))).toBe(
      result.reachedZ
    )
    expect(
      plan({ thickness: 0.3, overcut: 0, depthPerPass: 0.1, topZ: 0 })
        .passDepths
    ).toEqual([-0.1, -0.2, -0.3])
    expect(
      plan({ thickness: 0.1, overcut: 0.2, depthPerPass: 0.1, topZ: 0 })
        .reachedZ
    ).toBe(-0.30000000000000004)
  })

  it("ramps a full lap then closes a full lap at each depth, never plunging vertically in stock", () => {
    const result = plan()
    const cut = result.moves.filter((move) => move.kind !== "rapid")
    let distance = 0
    let rollingZ = input.topZ + 1
    for (const target of result.passDepths) {
      let ramp = 0
      while (distance < cut.length && ramp < result.perimeter - 1e-7) {
        const move = cut[distance++]
        expect(xyLength(move)).toBeGreaterThan(0)
        expect(move.to[2]).toBeLessThan(move.from[2])
        expect(move.from[2]).toBeLessThanOrEqual(rollingZ)
        expect(move.feed).toBe(input.plungeFeed)
        ramp += xyLength(move)
      }
      expect(ramp).toBeCloseTo(result.perimeter, 7)
      let finish = 0
      while (distance < cut.length && finish < result.perimeter - 1e-7) {
        const move = cut[distance++]
        expect(move.from[2]).toBe(target)
        expect(move.to[2]).toBe(target)
        expect(move.feed).toBe(input.cutFeed)
        finish += xyLength(move)
      }
      expect(finish).toBeCloseTo(result.perimeter, 7)
      rollingZ = target
    }
    expect(distance).toBe(cut.length)
  })

  it("enters a hole barely wider than the cutter on a gentle slope, from above the stock", () => {
    const shape: ContourShape = { kind: "circle", center: [0, 0], radius: 2.3 }
    const { moves } = plan({ shape, keep: "outside" })
    expect(moves[0].to[2]).toBe(input.topZ + 1)
    for (const move of moves.slice(1, -1))
      expect(move.from[2] - move.to[2]).toBeLessThanOrEqual(
        Math.tan(Math.PI / 18) * xyLength(move) + 1e-9
      )
  })

  it("only allows XY rapids at safe Z and finishes safely", () => {
    const result = plan()
    expect(result.start[2]).toBe(input.safeZ)
    for (const move of result.moves) {
      if (move.kind !== "rapid") continue
      if (xyLength(move) > 0) {
        expect(move.from[2]).toBe(input.safeZ)
        expect(move.to[2]).toBe(input.safeZ)
      } else {
        expect(
          Math.min(move.from[2], move.to[2]) >= input.topZ ||
            move.to[2] === input.safeZ
        ).toBe(true)
      }
    }
    expect(result.moves[0]).toMatchObject({ kind: "rapid", from: result.start })
    expect(result.moves.at(-1)).toMatchObject({
      kind: "rapid",
      to: result.start,
    })
  })

  it("spaces tabs evenly and holds the cutter above their full expanded width only on deeper passes", () => {
    const tabs = { count: 4, width: 6, height: 3 }
    const result = plan({ tabs })
    expect(result.tabs).toHaveLength(4)
    const plane = input.topZ - input.thickness + tabs.height
    const ends = result.tabs.map((zone) => (zone.start + zone.end) / 2)
    for (let i = 0; i < tabs.count; i++) {
      const zone = result.tabs[i]
      expect(zone.topZ).toBe(plane)
      expect(zone.end - zone.start).toBeGreaterThanOrEqual(
        tabs.width + input.toolDiameter - 1e-8
      )
      expect(zone.rampEnd).toBeGreaterThan(zone.end)
      expect(
        ends[(i + 1) % tabs.count] +
          (i === tabs.count - 1 ? result.perimeter : 0) -
          ends[i]
      ).toBeCloseTo(result.perimeter / tabs.count, 8)
    }
    const cut = result.moves.filter((move) => move.kind !== "rapid")
    let travelled = 0
    let raised = 0
    let deep = 0
    for (const move of cut) {
      const length = xyLength(move)
      if (move.to[2] < move.from[2]) expect(length).toBeGreaterThan(0)
      for (const t of [0.2, 0.5, 0.8]) {
        const at = travelled + t * length
        const lap = Math.floor(at / result.perimeter + 1e-9)
        const s = at - lap * result.perimeter
        const [, , z] = sample(move, t)
        if (lap === 1) expect(z).toBeCloseTo(result.passDepths[0], 8)
        if (lap === 5 && length > 0) {
          if (result.tabs.some((zone) => s > zone.start && s < zone.end)) {
            expect(z).toBeCloseTo(plane, 8)
            raised++
          } else if (
            result.tabs.every((zone) => s < zone.start || s > zone.rampEnd)
          ) {
            expect(z).toBeCloseTo(result.reachedZ, 8)
            deep++
          }
        }
      }
      travelled += length
    }
    expect(raised).toBeGreaterThan(0)
    expect(deep).toBeGreaterThan(0)
  })

  it("uses clockwise outside and counterclockwise inside, including rectangular corners", () => {
    for (const shape of [circle, rectangle]) {
      for (const keep of ["inside", "outside"] as const) {
        const arcs = plan({ shape, keep }).moves.filter(
          (move) => move.kind === "arc"
        )
        expect(arcs.length).toBeGreaterThan(0)
        for (const arc of arcs) {
          expect(arc.clockwise).toBe(keep === "inside")
          const a = sample(arc, 0)
          const b = sample(arc, 0.5)
          const cross =
            (a[0] - arc.center[0]) * (b[1] - arc.center[1]) -
            (a[1] - arc.center[1]) * (b[0] - arc.center[0])
          expect(Math.sign(cross)).toBe(keep === "inside" ? -1 : 1)
        }
      }
    }
  })

  it.each([
    [{ toolDiameter: 0 }, "invalid-dimension"],
    [{ thickness: -1 }, "invalid-dimension"],
    [{ plungeFeed: Infinity }, "invalid-dimension"],
    [{ depthPerPass: NaN }, "invalid-dimension"],
    [{ overcut: -0.1 }, "invalid-dimension"],
    [
      { shape: { kind: "circle", center: [0, 0], radius: 0 } },
      "invalid-dimension",
    ],
    [
      { shape: { kind: "rectangle", min: [0, 0], max: [0, 10] } },
      "invalid-dimension",
    ],
    [
      {
        shape: {
          kind: "rectangle",
          min: [0, 0],
          max: [10, 10],
          cornerRadius: 6,
        },
      },
      "invalid-dimension",
    ],
    [{ keep: "outside", toolDiameter: 40 }, "tool-too-large"],
    [{ shape: rectangle, keep: "outside", toolDiameter: 30 }, "tool-too-large"],
    [
      { shape: rectangle, keep: "outside", toolDiameter: 12 },
      "inner-corner-too-small",
    ],
    [
      {
        shape: { kind: "rectangle", min: [0, 0], max: [20, 20] },
        keep: "outside",
      },
      "inner-corner-too-small",
    ],
    [{ tabs: { count: 2, width: 4, height: 9 } }, "tab-too-high"],
    [{ tabs: { count: 100, width: 4, height: 1 } }, "tabs-overlap"],
    [{ tabs: { count: 1.5, width: 4, height: 1 } }, "invalid-dimension"],
    [{ tabs: { count: 1, width: 0, height: 1 } }, "invalid-dimension"],
    [{ safeZ: 1 }, "unsafe-z"],
  ] as const)("refuses %j with a stable code", (overrides, error) => {
    expect(planContour({ ...input, ...overrides })).toEqual({
      ok: false,
      error,
    })
  })

  it("rejects touching tabs, including across the seam", () => {
    expect(
      planContour({
        ...input,
        shape: { kind: "circle", center: [0, 0], radius: 10 },
        tabs: { count: 2, width: 10 * Math.PI, height: 1 },
      })
    ).toEqual({ ok: false, error: "tabs-overlap" })
  })

  it("rejects tabs too close for a slope back down between them", () => {
    const planned = (count: number) =>
      planContour({ ...input, tabs: { count, width: 6, height: 3 } })
    expect(planned(4).ok).toBe(true)
    expect(planned(6)).toEqual({ ok: false, error: "tabs-overlap" })
  })

  it("is deterministic and bounds both pass and move counts", () => {
    const tabs = { count: 4, width: 6, height: 3 }
    expect(plan({ tabs })).toEqual(plan({ tabs }))
    // This plan fits the move limit: only the pass limit can reject it.
    expect(
      plan({ thickness: 1000, overcut: 0, depthPerPass: 1 }).passDepths
    ).toHaveLength(1000)
    expect(
      planContour({ ...input, thickness: 1001, overcut: 0, depthPerPass: 1 })
    ).toEqual({
      ok: false,
      error: "limit-exceeded",
    })
    expect(
      planContour({
        ...input,
        shape: { kind: "circle", center: [0, 0], radius: 1000 },
        depthPerPass: 0.01,
        tabs: { count: 100, width: 2, height: 1 },
      })
    ).toEqual({ ok: false, error: "limit-exceeded" })
    // The coarser estimate fits, but geometry splits and tab lifts exceed the move limit.
    expect(
      planContour({
        ...input,
        shape: { kind: "circle", center: [0, 0], radius: 1000 },
        depthPerPass: 0.01,
        tabs: { count: 16, width: 2, height: 1 },
      })
    ).toEqual({ ok: false, error: "limit-exceeded" })
  })
  it("preserves the nominal tab width across exterior arcs and finishes every lap at the exact start", () => {
    const tabs = { count: 4, width: 10, height: 2 }
    const result = plan({
      tabs,
      shape: { kind: "circle", center: [15, 17], radius: 24 },
      toolDiameter: 8,
    })
    for (const zone of result.tabs) {
      // The exterior offset stretches a nominal arc by (24 + 4) / 24.
      expect(zone.end - zone.start).toBeCloseTo((10 * 28) / 24 + 8, 8)
    }
    const retract = result.moves[result.moves.length - 1]
    expect(retract.to).toEqual(result.start)
    expect(retract.from.slice(0, 2)).toEqual(result.start.slice(0, 2))
    expect(retract.from[2]).toBe(result.reachedZ)
  })

  it("keeps rounded rectangles and circle paths continuous for different tab counts", () => {
    for (const shape of [
      circle,
      rectangle,
      { ...rectangle, cornerRadius: 0 },
    ] as const) {
      for (const count of [1, 2, 3, 4, 5, 6, 8]) {
        const result = plan({ shape, tabs: { count, width: 2, height: 1 } })
        let last = result.start
        for (const move of result.moves) {
          expect(move.from).toEqual(last)
          if (move.kind === "arc") {
            expect(angleOf(move)).toBeGreaterThan(0)
            expect(angleOf(move)).toBeLessThanOrEqual(Math.PI / 2 + 1e-9)
          }
          if (move.kind !== "rapid" && move.to[2] < move.from[2])
            expect(xyLength(move)).toBeGreaterThan(0)
          if (move.kind === "rapid")
            expect(move.from.slice(0, 2)).toEqual(move.to.slice(0, 2))
          last = move.to
        }
        expect(last).toEqual(result.start)
      }
    }
  })

  it("allows zero overcut, a safety plane at the top and no tabs", () => {
    const result = plan({ safeZ: input.topZ, overcut: 0 })
    expect(result.tabs).toEqual([])
    expect(result.reachedZ).toBe(input.topZ - input.thickness)
    expect(result.moves[0].kind).toBe("arc")
    expect(result.moves.at(-1)?.to).toEqual(result.start)
  })
})
