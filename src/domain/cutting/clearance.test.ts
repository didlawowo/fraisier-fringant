import { describe, expect, it } from "vitest"
import { checkContour } from "./clearance"
import type { ContourClearanceInput } from "./clearance"
import { planContour } from "./contour"
import type { ContourMove, ContourPlan } from "./contour"
import type { Vec2, XYZ } from "../geometry/frame"

type Position = XYZ<"work">
type Obstacle = ContourClearanceInput["obstacles"][number]

function box(x: number, y: number, u: number, v: number): Vec2[] {
  return [
    [x, y],
    [u, y],
    [u, v],
    [x, v],
  ]
}

const shape = { kind: "circle", center: [0, 0], radius: 10 } as const
const exterior = { name: "outer", outline: box(20, 0, 22, 2) }
const interior = { name: "inner", outline: box(-1, -1, 1, 1) }

function generated(tabs = 0): ContourPlan {
  const result = planContour({
    shape,
    keep: "inside",
    toolDiameter: 2,
    topZ: 0,
    thickness: 5,
    overcut: 0.1,
    depthPerPass: 3,
    safeZ: 10,
    cutFeed: 450,
    plungeFeed: 100,
    tabs: { count: tabs, width: 3, height: 1 },
  })
  if (!result.ok) throw new Error(result.error)
  return result.value
}

function input(
  overrides: Partial<ContourClearanceInput> = {}
): ContourClearanceInput {
  return {
    plan: generated(),
    shape,
    keep: "inside",
    tool: { diameter: 2, stickout: 12, holderDiameter: 8 },
    stock: {
      outline: box(-30, -30, 30, 30),
      bottomZ: -5,
      topZ: 0,
      cutouts: [],
    },
    obstacles: [],
    clampContacts: [exterior, interior],
    otherCuts: [],
    margin: 0.5,
    ...overrides,
  }
}

function path(...moves: ContourMove[]): ContourPlan {
  return {
    start: moves[0].from,
    moves,
    reachedZ: -5,
    passDepths: [-5],
    perimeter: 50,
    tabs: [],
  }
}

const line = (from: Position, to: Position): ContourMove => ({
  kind: "line",
  from,
  to,
  feed: 100,
})

const rapid = (from: Position, to: Position): ContourMove => ({
  kind: "rapid",
  from,
  to,
})

function obstacle(
  kind: Obstacle["kind"],
  name: string,
  min: Position,
  max: Position
): Obstacle {
  return {
    kind,
    name,
    min: [min[0], min[1], min[2]],
    max: [max[0], max[1], max[2]],
  }
}

function codes(value: ContourClearanceInput) {
  return checkContour(value).map((problem) => problem.code)
}

describe("checkContour", () => {
  it("accepts a complete generated plan with both sides held", () => {
    expect(checkContour(input())).toEqual([])
    expect(checkContour(input({ plan: generated(3) }))).toEqual([])
  })

  it("checks cutter radius against a rotated plate, including equality", () => {
    const stock = {
      ...input().stock,
      outline: [
        [0, 15],
        [15, 0],
        [0, -15],
        [-15, 0],
      ] as const,
    }
    const plan = path(line([7, 4, -2], [10, 4, -2]))
    const result = checkContour(
      input({ plan, stock, clampContacts: [interior] })
    )
    expect(result).toContainEqual(
      expect.objectContaining({
        code: "outside-stock",
        severity: "error",
        at: [10, 4, -2],
      })
    )
    expect(result.find((p) => p.code === "outside-stock")?.gap).toBeLessThan(0)
    const flat = { ...input().stock, outline: box(-20, -20, 10, 20) }
    expect(
      codes(input({ plan: path(line([0, 0, -2], [9, 0, -2])), stock: flat }))
    ).toContain("outside-stock")
  })

  it("checks the entire swept cutter against each prior cutout, including tangency", () => {
    const stock = {
      ...input().stock,
      cutouts: [box(3, 1, 4, 2), box(6, -2, 7, -1)],
    }
    const plan = path(line([0, 0, -2], [10, 0, -2]))
    const result = checkContour(input({ plan, stock })).filter(
      (p) => p.code === "over-cutout"
    )
    expect(result).toHaveLength(2)
    expect(result[0].gap).toBeCloseTo(0)
    expect(result[0].at?.[0]).toBeGreaterThan(0)
    expect(result[0].at?.[0]).toBeLessThan(10)
    expect(
      codes(input({ plan: path(rapid([0, 0, 3], [10, 0, 3])), stock }))
    ).not.toContain("over-cutout")
  })

  it("distinguishes obstacles by kind, includes margin equality and returns every hit in order", () => {
    const plan = path(line([0, 0, -2], [10, 0, -2]))
    const obstacles = [
      obstacle("clamp", "C", [2, 1.5, -2], [3, 2, 1]),
      obstacle("screw", "S", [5, -1, -2], [6, 1, 1]),
      obstacle("other", "O", [8, -1, -2], [9, 1, 1]),
    ]
    const result = checkContour(input({ plan, obstacles }))
    expect(
      result.map(({ code, name, severity }) => ({ code, name, severity }))
    ).toEqual([
      { code: "hits-clamp", name: "C", severity: "error" },
      { code: "hits-screw", name: "S", severity: "error" },
      { code: "hits-obstacle", name: "O", severity: "error" },
    ])
    expect(result[0].gap).toBeCloseTo(0.5)
    expect(result[1].gap).toBeLessThan(0)
    expect(checkContour(input({ plan, obstacles }))).toEqual(result)
  })

  it("clears known obstacles below the tip but treats unknown height as unbounded", () => {
    const plan = path(line([0, 0, 2], [10, 0, -2]))
    const solid = obstacle("screw", "low", [0, -0.5, -4], [1, 0.5, -3])
    expect(codes(input({ plan, obstacles: [solid] }))).not.toContain(
      "hits-screw"
    )
    const hidden = { ...solid, heightUnknown: true }
    expect(codes(input({ plan, obstacles: [hidden] }))).toContain("hits-screw")
    const high = obstacle("other", "high", [8, -1, 15], [9, 1, 16])
    expect(codes(input({ plan, obstacles: [high] }))).not.toContain(
      "hits-obstacle"
    )
    expect(codes(input({ plan, obstacles: [high] }))).toContain("holder-hits")
  })

  it("reports vertical separation at margin and clears a strictly lower obstacle", () => {
    const plan = path(rapid([0, 0, 2], [10, 0, 2]))
    const solid = obstacle("screw", "low", [4, -1, 0], [5, 1, 1.5])
    const result = checkContour(input({ plan, obstacles: [solid] }))
    expect(result).toContainEqual(
      expect.objectContaining({ code: "hits-screw", gap: 0.5 })
    )
    const lower = obstacle("screw", "low", [4, -1, 0], [5, 1, 1.49])
    expect(checkContour(input({ plan, obstacles: [lower] }))).toEqual([])
  })

  it("uses the actual rotated solid footprint, not its bounding box", () => {
    const solid = {
      ...obstacle("clamp", "rotated", [0, 0, 0], [10, 10, 2]),
      footprint: [
        [0, 0],
        [1, 0],
        [10, 9],
        [10, 10],
        [9, 10],
        [0, 1],
      ] as const,
    }
    const plan = path(line([0, 9, -1], [1, 9, -1]))
    expect(checkContour(input({ plan, obstacles: [solid] }))).toEqual([])
  })

  it("finds holder-only collisions and a short tool at the final depth", () => {
    const plan = path(line([0, 0, -2], [10, 0, -2]))
    const solid = obstacle("clamp", "tall", [4, 3, 0], [5, 4, 15])
    const result = checkContour(input({ plan, obstacles: [solid] }))
    expect(result).toContainEqual(
      expect.objectContaining({
        code: "holder-hits",
        name: "tall",
        gap: expect.any(Number),
      })
    )
    expect(result.some((p) => p.code === "hits-clamp")).toBe(false)
    const tool = { ...input().tool, stickout: 5.5 }
    const short = checkContour(input({ tool }))
    expect(short).toContainEqual(
      expect.objectContaining({ code: "holder-hits", severity: "error" })
    )
    expect(short.find((p) => p.code === "holder-hits")?.at?.[2]).toBeLessThan(
      -4
    )
  })

  it("checks rapid sweeps and the start even with no moves", () => {
    const solid = obstacle("screw", "rapid", [5, -1, 0], [6, 1, 4])
    const plan = path(rapid([0, 0, 2], [10, 0, 2]))
    expect(codes(input({ plan, obstacles: [solid] }))).toContain("hits-screw")
    const startOnly = { ...plan, moves: [], start: [5, 0, 2] as const }
    expect(codes(input({ plan: startOnly, obstacles: [solid] }))).toContain(
      "hits-screw"
    )
    const holder = obstacle("clamp", "holder", [5, 3, 13], [6, 4, 15])
    expect(codes(input({ plan, obstacles: [holder] }))).toContain("holder-hits")
    expect(codes(input({ plan: startOnly, obstacles: [holder] }))).toContain(
      "holder-hits"
    )
  })

  it.each([false, true])(
    "follows the real arc rather than its chord (clockwise=%s)",
    (clockwise) => {
      const from: Position = [10, 0, -2]
      const to: Position = [0, 10, -2]
      const plan = path({
        kind: "arc",
        from: clockwise ? to : from,
        to: clockwise ? from : to,
        center: [0, 0],
        clockwise,
        feed: 100,
      })
      const solid = obstacle("screw", "arc", [6.9, 6.9, -2], [7.2, 7.2, 0])
      const chord = obstacle("screw", "chord", [4.9, 4.9, -2], [5.1, 5.1, 0])
      const result = checkContour(input({ plan, obstacles: [solid, chord] }))
      expect(
        result.filter((p) => p.code === "hits-screw").map((p) => p.name)
      ).toEqual(["arc"])
      const at = result.find((p) => p.code === "hits-screw")?.at
      expect(Math.hypot(at?.[0] ?? 0, at?.[1] ?? 0)).toBeCloseTo(10, 8)
    }
  )

  it("subtracts chord error at a near-tangent curved obstacle", () => {
    const angle = 0.08
    const radius = 10
    const plan = path({
      kind: "arc",
      from: [radius, 0, -2],
      to: [radius * Math.cos(angle), radius * Math.sin(angle), -2],
      center: [0, 0],
      clockwise: false,
      feed: 100,
    })
    const mid = angle / 2
    const radial = (r: number, tangent: number): Vec2 => [
      r * Math.cos(mid) - tangent * Math.sin(mid),
      r * Math.sin(mid) + tangent * Math.cos(mid),
    ]
    // The true arc is just at margin, while the single chord is farther away.
    const solid = {
      ...obstacle("other", "tangent", [11, 0, -2], [12, 1, 0]),
      footprint: [
        radial(11.5, -0.01),
        radial(12, -0.01),
        radial(12, 0.01),
        radial(11.5, 0.01),
      ],
    }
    expect(codes(input({ plan, obstacles: [solid] }))).toContain(
      "hits-obstacle"
    )
  })

  it("reports all other machining areas touched by the cutting radius, but not during rapid", () => {
    const otherCuts = [
      { name: "pocket", outline: box(3, 1, 4, 2) },
      { name: "slot", outline: box(7, -1, 8, 1) },
    ]
    const plan = path(line([0, 0, -2], [10, 0, -2]))
    const result = checkContour(input({ plan, otherCuts }))
    expect(result.map(({ code, name }) => ({ code, name }))).toEqual([
      { code: "touches-other-cut", name: "pocket" },
      { code: "touches-other-cut", name: "slot" },
    ])
    expect(
      codes(input({ plan: path(rapid([0, 0, 2], [10, 0, 2])), otherCuts }))
    ).not.toContain("touches-other-cut")
  })

  it("requires a clamp on the remaining exterior, not merely the inside or kerf", () => {
    for (const clampContacts of [
      [],
      [interior],
      [{ name: "kerf", outline: box(10.2, -0.1, 11.8, 0.1) }],
      [{ name: "off stock", outline: box(40, 40, 41, 41) }],
    ]) {
      expect(checkContour(input({ clampContacts }))).toContainEqual(
        expect.objectContaining({ code: "stock-not-held", severity: "error" })
      )
    }
    expect(codes(input({ clampContacts: [exterior] }))).not.toContain(
      "stock-not-held"
    )
    const rounded = {
      kind: "rectangle",
      min: [-8, -8],
      max: [8, 8],
      cornerRadius: 3,
    } as const
    expect(
      codes(input({ shape: rounded, clampContacts: [interior] }))
    ).toContain("stock-not-held")
  })

  it("warns about the detached inside only without tabs or an interior contact", () => {
    expect(checkContour(input({ clampContacts: [exterior] }))).toEqual([
      expect.objectContaining({ code: "loose-part", severity: "warning" }),
    ])
    expect(
      checkContour(input({ clampContacts: [exterior], plan: generated(3) }))
    ).toEqual([])
    expect(checkContour(input())).toEqual([])
    const insideKerf = { name: "inner kerf", outline: box(8.5, -0.1, 9.5, 0.1) }
    expect(
      codes(input({ keep: "outside", clampContacts: [exterior, insideKerf] }))
    ).toContain("loose-part")
    expect(codes(input({ keep: "outside" }))).not.toContain("loose-part")
  })

  it("credits positive-area contact on either side even when it crosses the shape", () => {
    const spanning = { name: "spanning", outline: box(-15, -1, 15, 1) }
    expect(checkContour(input({ clampContacts: [spanning] }))).toEqual([])
    const clockwise = {
      name: "outer",
      outline: [...exterior.outline].reverse(),
    }
    expect(
      checkContour(input({ clampContacts: [clockwise, interior] }))
    ).toEqual([])
    const clipped = { name: "partial", outline: box(29, -1, 35, 1) }
    expect(checkContour(input({ clampContacts: [clipped, interior] }))).toEqual(
      []
    )
    const hole = box(19, -1, 23, 3)
    expect(
      codes(
        input({
          clampContacts: [exterior, interior],
          stock: { ...input().stock, cutouts: [hole] },
        })
      )
    ).toContain("stock-not-held")
  })

  it.each([
    { diameter: 0 },
    { diameter: -1 },
    { stickout: Infinity },
    { holderDiameter: NaN },
  ])("rejects invalid tool dimensions %j", (tool) => {
    expect(codes(input({ tool: { ...input().tool, ...tool } }))).toEqual([
      "invalid-input",
    ])
  })

  it("rejects invalid stock, margins, shapes, polygons and positions", () => {
    const original = input()
    const invalid: ContourClearanceInput[] = [
      input({ margin: 0 }),
      input({ margin: NaN }),
      input({ stock: { ...original.stock, topZ: -5 } }),
      input({
        stock: {
          ...original.stock,
          outline: [
            [0, 0],
            [1, 1],
          ],
        },
      }),
      input({
        stock: {
          ...original.stock,
          cutouts: [
            [
              [0, 0],
              [1, 1],
              [2, 2],
            ],
          ],
        },
      }),
      input({ shape: { ...shape, radius: -1 } }),
      input({ plan: { ...original.plan, start: [0, Infinity, 0] } }),
      input({ clampContacts: [{ name: "bad", outline: [] }] }),
      input({
        otherCuts: [
          {
            name: "bad",
            outline: [
              [0, 0],
              [0, 0],
              [0, 0],
            ],
          },
        ],
      }),
      input({ obstacles: [obstacle("clamp", "bad", [0, 0, 0], [1, 1, 0])] }),
    ]
    for (const value of invalid) expect(codes(value)).toEqual(["invalid-input"])
  })

  it("rejects unusable arcs and bounds subdivision even on extreme radii", () => {
    const plan = path({
      kind: "arc",
      from: [10000, 0, -2],
      to: [10000, 0, -2],
      center: [-10000, 0],
      clockwise: true,
      feed: 100,
    })
    const value = input({ plan })
    expect(codes(value)).toContain("invalid-input")
    expect(checkContour(value)).toEqual(checkContour(value))
    const invalidArc = path({
      kind: "arc",
      from: [10, 0, -2],
      to: [0, 9, -2],
      center: [0, 0],
      clockwise: false,
      feed: 100,
    })
    expect(codes(input({ plan: invalidArc }))).toContain("invalid-input")
  })
})
