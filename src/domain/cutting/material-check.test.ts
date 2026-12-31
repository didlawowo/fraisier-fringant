import { describe, expect, it } from "vitest"
import { liftLines } from "../design-rules/check"
import { parseGCode } from "../nc/gcode"
import type { GCodeSegment } from "../nc/gcode"
import { contourFrame } from "./contour-frame"
import { contourNc } from "./contour-operation"
import { checkMaterial } from "./material-check"
import type { MaterialCheckInput, MaterialProblem } from "./material-check"
import { planPart, wholeCut } from "./part/plan"
import type { PartSource } from "./part/source"

type Shape = PartSource["shape"]
type Ring = [number, number][]

const plate = (height: number) => ({ width: 100, depth: 80, height })

const box = (x0: number, y0: number, x1: number, y1: number): Ring => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
]

/** Off the part's centre, so clipping's rounding leaves dust the planner must ignore. */
const POCKET = { x: 8.123, y: -1.377, depth: 2 }

const circle = (radius: number): Ring =>
  Array.from({ length: 53 }, (_, index) => {
    const angle = 0.07 + (index * 2 * Math.PI) / 53
    return [
      POCKET.x + radius * Math.cos(angle),
      POCKET.y + radius * Math.sin(angle),
    ]
  })

const part = (
  shape: Shape,
  position: [number, number] = [40, 30],
  rotation = 0
): PartSource => ({
  kind: "part",
  model: { id: null, name: "Pièce", face: "top" },
  shape,
  position,
  rotation,
  overcut: 0.1,
  depthPerPass: 0.5,
  safeHeight: 5,
  cutFeed: 500,
  plungeFeed: 200,
  spindleSpeed: 12_000,
  tabs: { count: 4, width: 3, height: 1 },
  margin: 0.5,
  tool: 1,
})

const plain = (height = 4): Shape => ({
  width: 30,
  depth: 20,
  height,
  levels: [{ depth: 0, rings: [box(-15, -10, 15, 10)] }],
})

const pocketed = (radius: number): Shape => ({
  width: 60,
  depth: 40,
  height: 5,
  levels: [
    { depth: 0, rings: [box(-30, -20, 30, 20), circle(radius).reverse()] },
    { depth: POCKET.depth, rings: [circle(radius)] },
  ],
})

const stepped: Shape = {
  width: 30,
  depth: 22,
  height: 5,
  levels: [
    { depth: 0, rings: [box(-15, -11, -6.188, 11)] },
    { depth: 1.837, rings: [box(-6.188, -11, 7.82, 11)] },
    { depth: 2.137, rings: [box(7.82, -11, 15, 11)] },
  ],
}

/** The program that cuts a part, as the app writes it. */
function programOf(source: PartSource, diameter: number): string {
  const stock = plate(source.shape.height)
  const frame = contourFrame({
    stock,
    stockAnchor: [0, 0, 0],
    workOrigin: [0, 0, stock.height],
  })
  const planned = planPart(source, { diameter, frame, stock })
  if (!planned.ok) throw new Error(planned.error)
  return contourNc(wholeCut(planned.value), source, frame)
}

const pocketCentre = ({ position }: PartSource) => [
  position[0] + POCKET.x,
  position[1] + POCKET.y,
]

type Options = {
  /** False when other lines than the program's cut the part. */
  readonly own?: boolean
  readonly known?: boolean
  readonly keep?: (segment: GCodeSegment) => boolean
}

function check(
  nc: string,
  source: PartSource,
  diameter: number,
  { own = true, known = true, keep = () => true }: Options = {}
): MaterialProblem[] {
  const program = parseGCode(nc)
  const lines = nc.split("\n")
  const radius = diameter / 2
  const input: MaterialCheckInput = {
    segments: program.segments.filter(keep),
    settles: program.settles,
    lifts: liftLines(lines),
    cutters: [
      {
        segmentStart: 0,
        segmentEnd: program.segments.length,
        flutes: known
          ? [
              [0, 0],
              [radius, 0],
              [radius, 20],
            ]
          : null,
      },
    ],
    setup: {
      stockAnchor: [0, 0, 0],
      workOrigin: [0, 0, source.shape.height],
      stock: plate(source.shape.height),
    },
    parts: [
      {
        ...source,
        operationId: "part",
        startLine: own ? 1 : 900,
        endLine: own ? lines.length : 901,
      },
    ],
    operations: [
      {
        operationId: own ? "part" : "other",
        startLine: 1,
        endLine: lines.length,
      },
    ],
    holds: [],
  }
  return checkMaterial(input)
}

const codes = (problems: readonly MaterialProblem[]) =>
  problems.map(({ code }) => code)
const errors = (problems: readonly MaterialProblem[]) =>
  codes(problems.filter(({ severity }) => severity === "error"))

const shifted = (nc: string, by: number) =>
  nc.replace(/X(-?[\d.]+)/g, (_, x: string) => `X${Number(x) + by}`)

/** Cuts beside the part, lifts in machine coordinates, then comes over the part. */
const afterLift = (last: string[]) =>
  [
    "G90 G21",
    "M3 S1000",
    "G0 X5 Y5",
    "G0 Z5",
    "G1 Z-1 F200",
    "G53 G0 Z-3",
    "G0 X40 Y30",
    ...last,
    "G53 G0 Z-3",
    "M5",
  ].join("\n")

describe("checkMaterial", () => {
  it("finds nothing wrong with the program planned for a part", () => {
    const source = part(plain())
    expect(errors(check(programOf(source, 2), source, 2))).toEqual([])
  })

  it("reports a part bitten by a program half a millimetre off", () => {
    const source = part(plain())
    const nc = shifted(programOf(source, 2), 0.5)
    expect(errors(check(nc, source, 2))).toContain("cuts-part")
  })

  it("reports a rapid through the plate", () => {
    const nc = afterLift(["G0 X10 Y5 Z-1"])
    const found = check(nc, part(plain()), 2, { own: false })
    expect(errors(found)).toContain("rapid-in-stock")
  })

  it.each([2.74, 3.8])(
    "sees a round pocket of radius %d cleared to its centre",
    (radius) => {
      const source = part(pocketed(radius), [50, 40])
      const nc = programOf(source, 2)
      expect(codes(check(nc, source, 2))).not.toContain("not-cleared")
      const [x, y] = pocketCentre(source)
      const gaps = parseGCode(nc)
        .segments.filter(
          ({ end, rapid }) => !rapid && Math.abs(end[2] + POCKET.depth) < 0.001
        )
        .map(({ end }) => Math.hypot(end[0] - x, end[1] - y))
      expect(Math.min(...gaps)).toBeLessThan(1)
    }
  )

  it("reports metal forgotten in the middle of a pocket", () => {
    const source = part(pocketed(6))
    const [x, y] = pocketCentre(source)
    const atWall = ({ start, end }: GCodeSegment) =>
      [start, end].every((at) => Math.hypot(at[0] - x, at[1] - y) > 3.5)
    const found = check(programOf(source, 2), source, 2, { keep: atWall })
    expect(errors(found)).toContain("not-cleared")
  })

  it("accepts a part in steps whose walls fall between the cells", () => {
    const source = part(stepped, [32.608, 27.708], 176)
    expect(errors(check(programOf(source, 2), source, 2))).toEqual([])
  })

  it("sees the tool plunge again to the height it had before a lift", () => {
    const source = part(plain())
    const own = { own: false }
    const plunged = check(afterLift(["G1 Z-1 F200"]), source, 2, own)
    expect(errors(plunged)).toContain("cuts-part")
    const stayedUp = check(afterLift([]), source, 2, own)
    expect(errors(stayedUp)).toEqual([])
  })

  it("reports a tool of unknown shape that enters the plate", () => {
    const source = part(plain())
    const found = check(programOf(source, 2), source, 2, { known: false })
    expect(errors(found)).toContain("unknown-tool")
  })
})
