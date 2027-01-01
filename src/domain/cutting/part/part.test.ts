import { describe, expect, it } from "vitest"
import { createTool } from "../../tools/tool"
import type { ToolGeometry } from "../../tools/tool"
import { contourFrame } from "../contour-frame"
import { planPart, wholeCut } from "./plan"
import { followsFlutes, roundsFeet } from "./setup"
import { readPartShape } from "./shape"
import type { PartMesh } from "./shape"
import { PartShapeSchema } from "./source"
import type { PartShape, PartSource } from "./source"

type Point3 = readonly [number, number, number]
type Triangle = readonly [Point3, Point3, Point3]
type Box = readonly [x0: number, y0: number, x1: number, y1: number]

/** A rectangle at a height, counter-clockwise from above. */
const outline = ([x0, y0, x1, y1]: Box, z: (x: number) => number) =>
  [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ].map(([x, y]): Point3 => [x, y, z(x)])

/** The triangles between two outlines of four points. */
const wall = (from: Point3[], to: Point3[]) =>
  from.flatMap((point, index): Triangle[] => {
    const next = (index + 1) % 4
    return [
      [point, from[next], to[next]],
      [point, to[next], to[index]],
    ]
  })

/** A closed solid: a bottom, outlines joined from the bottom up, and a top. */
function solid(outlines: Point3[][]): PartMesh {
  const bottom = outlines[0]
  const top = outlines[outlines.length - 1]
  const triangles: Triangle[] = [
    [bottom[0], bottom[2], bottom[1]],
    [bottom[0], bottom[3], bottom[2]],
    [top[0], top[1], top[2]],
    [top[0], top[2], top[3]],
    ...outlines
      .slice(1)
      .flatMap((points, index) => wall(outlines[index], points)),
  ]
  const positions = triangles.flat(2)
  return {
    positions,
    indices: Array.from({ length: positions.length / 3 }, (_, index) => index),
  }
}

const FOOT: Box = [0, 0, 40, 20]
const STEP = 2
const box = solid([outline(FOOT, () => 0), outline(FOOT, () => 5)])
const shouldered = solid([
  outline(FOOT, () => 0),
  outline(FOOT, () => 5 - STEP),
  outline([10, 5, 30, 15], () => 5 - STEP),
  outline([10, 5, 30, 15], () => 5),
])
const sloped = solid([outline(FOOT, () => 0), outline(FOOT, (x) => 5 + x / 5)])

const PLAIN: PartShape = {
  width: 40,
  depth: 20,
  height: 5,
  levels: [
    {
      depth: 0,
      rings: [
        [
          [-20, -10],
          [20, -10],
          [20, 10],
          [-20, 10],
        ],
      ],
    },
  ],
}
/** The same part with a 4 mm square hole. */
const HOLED: PartShape = {
  ...PLAIN,
  levels: [
    {
      depth: 0,
      rings: [
        ...PLAIN.levels[0].rings,
        [
          [-2, 2],
          [2, 2],
          [2, -2],
          [-2, -2],
        ],
      ],
    },
  ],
}

const source = (shape: PartShape): PartSource => ({
  kind: "part",
  model: { id: null, name: "Pièce", face: "top" },
  shape,
  position: [40, 30],
  rotation: 0,
  overcut: 0.1,
  depthPerPass: 1,
  safeHeight: 5,
  cutFeed: 100,
  plungeFeed: 50,
  spindleSpeed: 10_000,
  tabs: { count: 4, width: 3, height: 1 },
  margin: 0.5,
  tool: 1,
})

const setup = (diameter: number, height = 5) => {
  const stock = { width: 80, depth: 60, height }
  const frame = contourFrame({
    stock,
    stockAnchor: [0, 0, 0],
    workOrigin: [0, 0, height],
  })
  return { diameter, stock, frame }
}

function planned(diameter: number) {
  const result = planPart(source(PLAIN), setup(diameter))
  if (!result.ok) throw new Error(result.error)
  return result.value
}

describe("readPartShape", () => {
  it("reads the size and the single level of a box", () => {
    const result = readPartShape(box, "top")
    if (!result.ok) throw new Error(result.error)
    const { width, depth, height, levels } = result.value
    expect([width, depth, height]).toEqual([40, 20, 5])
    expect(levels.map((level) => level.depth)).toEqual([0])
  })

  it("reads a shoulder as a second level", () => {
    const result = readPartShape(shouldered, "top")
    if (!result.ok) throw new Error(result.error)
    expect(result.value.levels.map((level) => level.depth)).toEqual([0, STEP])
  })

  it("refuses a sloped top", () => {
    expect(readPartShape(sloped, "top")).toMatchObject({
      ok: false,
      error: "sloped",
    })
  })
})

describe("planPart", () => {
  it("keeps the cutter's centre a radius away from the part", () => {
    const [x, y] = source(PLAIN).position
    const gaps = planned(3).steps.flatMap(({ plan }) =>
      [plan.start, ...plan.moves.map((move) => move.to)].map((at) =>
        Math.hypot(
          Math.max(Math.abs(at[0] - x) - PLAIN.width / 2, 0),
          Math.max(Math.abs(at[1] - y) - PLAIN.depth / 2, 0)
        )
      )
    )
    expect(Math.min(...gaps)).toBeGreaterThan(1.5 - 0.02)
  })

  it("only moves fast above the plate, or straight up out of it", () => {
    const { topZ } = setup(3).frame
    const rapids = wholeCut(planned(3)).moves.filter(
      ({ kind }) => kind === "rapid"
    )
    expect(rapids).not.toEqual([])
    for (const { from, to } of rapids) {
      expect(to[2]).toBeGreaterThanOrEqual(topZ)
      if (from[2] < topZ) expect(to.slice(0, 2)).toEqual(from.slice(0, 2))
    }
  })

  it("leaves the tabs on the last lap and goes through elsewhere", () => {
    const { bottomZ } = setup(3).frame
    const step = planned(3).steps.at(-1)
    if (step?.kind !== "outline") throw new Error("No outline")
    const heights = step.plan.moves
      .slice(step.plan.lastLap)
      .filter(({ kind }) => kind !== "rapid")
      .flatMap(({ from, to }) => [from[2], to[2]])
    expect(Math.min(...heights)).toBeCloseTo(bottomZ - 0.1, 2)
    expect(Math.max(...heights)).toBeCloseTo(bottomZ + 1, 2)
  })

  it("refuses a part thicker than the plate", () => {
    expect(planPart(source(PLAIN), setup(3, 4))).toMatchObject({
      ok: false,
      error: "part-too-tall",
    })
  })

  it("refuses a cutter wider than a hole", () => {
    expect(planPart(source(HOLED), setup(6))).toMatchObject({
      ok: false,
      error: "tool-too-large",
    })
  })
})

describe("cutter limits", () => {
  const cutter = (kind: string, geometry: Partial<ToolGeometry>) => {
    const tool = createTool()
    return {
      ...tool,
      kind,
      diameter: 6,
      geometry: { ...tool.geometry, ...geometry },
    }
  }

  it.each([
    { fluteLength: 5, shankDiameter: 8, expected: null },
    { fluteLength: null, shankDiameter: 8, expected: null },
    { fluteLength: 1, shankDiameter: 8, expected: "wider" },
    { fluteLength: 1, shankDiameter: 6, expected: "rubs" },
  ])(
    "says $expected for flutes of $fluteLength and a shank of $shankDiameter in a 5 mm cut",
    ({ expected, ...geometry }) => {
      expect(followsFlutes(cutter("flat end mill", geometry), 5)).toBe(expected)
    }
  )

  it.each([
    { kind: "flat end mill", cornerRadius: 0.5, expected: true },
    { kind: "ball end mill", cornerRadius: null, expected: true },
    { kind: "flat end mill", cornerRadius: null, expected: false },
    { kind: "flat end mill", cornerRadius: 0, expected: false },
  ])(
    "says $expected for a $kind with corners of $cornerRadius leaving metal at the foot of walls",
    ({ kind, cornerRadius, expected }) => {
      expect(roundsFeet(cutter(kind, { cornerRadius }))).toBe(expected)
    }
  )
})

describe("PartShapeSchema", () => {
  const withDepths = (depths: number[]) =>
    PartShapeSchema.safeParse({
      ...PLAIN,
      levels: depths.map((depth) => ({ ...PLAIN.levels[0], depth })),
    }).success

  it("wants levels that start at the top and go down", () => {
    expect(withDepths([0, 1, 2])).toBe(true)
    expect(withDepths([1])).toBe(false)
    expect(withDepths([0, 1, 1])).toBe(false)
    expect(withDepths([0, 2, 1])).toBe(false)
  })
})
