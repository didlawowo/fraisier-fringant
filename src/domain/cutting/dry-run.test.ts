import { describe, expect, test } from "vitest"
import { kitForPlate } from "../fixtures/catalog"
import { boxModel, fixtureInstance } from "../fixtures/definitions"
import type { FixtureInstance } from "../fixtures/definitions"
import { createOperation } from "../operations/operation"
import { createPlate, createPlateSetup } from "../plate/plate"
import type { Plate } from "../plate/plate"
import type { Point3 } from "../primitives"
import { createTool } from "../tools/tool"
import { dryRun, nudge } from "./dry-run"
import type { ContourSource } from "./source"

const stock = {
  id: "stock",
  name: "Wood",
  material: "Wood",
  width: 100,
  depth: 100,
  height: 5,
  color: "#808080",
}
const tool = { ...createTool(), diameter: 2 }
const source: ContourSource = {
  kind: "contour",
  shape: { kind: "circle", center: [50, 50], radius: 10 },
  keep: "inside",
  tool: 5,
  overcut: 0.1,
  depthPerPass: 3,
  safeHeight: 25,
  cutFeed: 450,
  plungeFeed: 600,
  spindleSpeed: 12000,
  tabs: { count: 0, width: 0, height: 0 },
  margin: 0.5,
}
const rectangle: ContourSource = {
  ...source,
  shape: { kind: "rectangle", min: [20, 30], max: [80, 70], cornerRadius: 3 },
}
function plateOf(params = source): Plate {
  return {
    ...createPlate(
      {
        ...createPlateSetup({ stock, stockSource: "assigned", fixtures: [] }),
        stockAnchor: [10, 20, 1],
        workOrigin: [31, 48, 3],
      },
      [
        createOperation("Contour", params, {
          id: "cut",
          tools: [{ local: 5, plate: 2 }],
        }),
      ]
    ),
    tools: [{ number: 2, toolId: tool.id }],
  }
}
function result(plate: Plate, plates: readonly Plate[] = []) {
  const planned = dryRun(
    plate,
    plate.operations[0],
    [tool],
    kitForPlate(plate),
    plates
  )
  if (!planned.ok) throw new Error(planned.error)
  return planned.value
}
function fixture(
  name: string,
  position: Point3,
  kind: "clamp" | "other" = "other",
  height = 3
) {
  return fixtureInstance({
    id: name,
    name,
    kind,
    color: "#808080",
    defaultEnabled: true,
    defaultPosition: position,
    defaultRotation: [0, 0, 0],
    model: boxModel(2, 2, height),
  })
}
function neighbour(fixtures: FixtureInstance[]): Plate {
  return {
    ...createPlate(
      createPlateSetup({ stock: null, stockSource: "unspecified", fixtures })
    ),
    name: "Neighbour",
  }
}

describe("contour dry run", () => {
  test("6: four uncompensated nominal circle and rectangle side marks", () => {
    expect(result(plateOf()).marks.map((mark) => mark.at)).toEqual([
      [70, 70, 8],
      [60, 80, 8],
      [50, 70, 8],
      [60, 60, 8],
    ])
    expect(result(plateOf(rectangle)).marks.map((mark) => mark.at)).toEqual([
      [60, 50, 8],
      [90, 70, 8],
      [60, 90, 8],
      [30, 70, 8],
    ])
    expect(
      result(plateOf({ ...source, keep: "outside" })).marks.map(
        (mark) => mark.at
      )
    ).toEqual(result(plateOf()).marks.map((mark) => mark.at))
  })

  test("7: each independent program stops at top + 2 with capped feed, spindle off and XY only after clearance", () => {
    const plate = plateOf()
    const kit = kitForPlate(plate)
    for (const mark of result(plate).marks) {
      expect(mark.reason).toBeNull()
      const lines = mark.program?.split("\n") ?? []
      expect(lines.slice(0, 3)).toEqual([
        "G21 G90 G17 G94",
        "M5",
        kit.clearanceRetract,
      ])
      expect(lines.at(-2)).toMatch(/^G0 X-?\d+\.\d+ Y-?\d+\.\d+$/)
      expect(lines.at(-1)).toBe("G1 Z5.000000 F300.000000")
      expect(lines.filter((line) => /^(G0|G1) Z/.test(line))).toEqual([
        "G1 Z5.000000 F300.000000",
      ])
      expect(mark.program).not.toMatch(/\bM[34]\b/)
    }
    expect(
      result(plateOf({ ...source, plungeFeed: 80 })).marks[0].program
    ).toContain("F80.000000")
  })

  test("8: withdrawal only retracts at machine clearance, keeping the spindle off", () => {
    const plate = plateOf()
    expect(result(plate).retract.split("\n")).toEqual([
      "G21 G90 G17 G94",
      "M5",
      kitForPlate(plate).clearanceRetract,
    ])
    expect(result(plate).retract).not.toMatch(/\b[XY]/)
  })

  test("9: individual marks block named local and neighbour fixtures or screws, not the remaining marks", () => {
    const base = plateOf()
    const plate = {
      ...base,
      setup: {
        ...base.setup,
        fixtures: [
          fixture("Local mount", [72.4, 70, 6]),
          fixture("Low mount", [50, 70, 6], "other", 1),
        ],
      },
    }
    const clamp = fixture("Shared clamp", [60, 84, 6], "clamp")
    const marks = result(plate, [neighbour([clamp])]).marks
    expect(marks[0]).toMatchObject({
      program: null,
      reason: expect.stringContaining("Local mount"),
    })
    expect(marks[1]).toMatchObject({
      program: null,
      reason: expect.stringContaining("Shared clamp"),
    })
    expect(marks[1].reason).toContain("screw")
    expect(marks[2].program).not.toBeNull()
    expect(marks[3].program).not.toBeNull()
    const photo = fixture("Photo mount", [87, 70, 6])
    expect(result(base, [neighbour([photo])]).marks[0].program).not.toBeNull()
    expect(
      result(base, [neighbour([{ ...photo, fromPhoto: true }])]).marks[0]
    ).toMatchObject({
      program: null,
      reason: expect.stringContaining("Photo mount"),
    })
    const thinStop = fixture("Thin stop", [70, 70, 6])
    const thin = {
      ...thinStop,
      definition: { ...thinStop.definition, model: boxModel(0, 2, 3) },
    }
    expect(result(base, [neighbour([thin])]).marks[0]).toMatchObject({
      program: null,
      reason: expect.stringContaining("Thin stop"),
    })
    const unknown = fixture("Unknown height", [70, 70, 6], "other", 1)
    expect(
      result(base, [neighbour([{ ...unknown, heightUnknown: true }])]).marks[0]
        .program
    ).toBeNull()
    expect(
      dryRun(
        base,
        base.operations[0],
        [{ ...tool, diameter: null }],
        kitForPlate(base),
        []
      )
    ).toMatchObject({ ok: false })
  })

  test("10: nudge moves both shapes by the bed delta on a turned stock, without mutation; refuses non-finite", () => {
    for (const params of [source, rectangle]) {
      const original = plateOf(params)
      const plate = { ...original, setup: { ...original.setup, stockTurn: 5 } }
      const before = structuredClone(params)
      const shift = nudge(plate, params, [0.2, -0.3])
      expect(shift.ok).toBe(true)
      if (!shift.ok) throw new Error(shift.error)
      const moved = {
        ...plate,
        operations: [{ ...plate.operations[0], source: shift.value }],
      }
      result(plate).marks.forEach((mark, i) => {
        const next = result(moved).marks[i].at
        expect(next[0] - mark.at[0]).toBeCloseTo(0.2, 8)
        expect(next[1] - mark.at[1]).toBeCloseTo(-0.3, 8)
        expect(next[2]).toBe(mark.at[2])
      })
      expect(params).toEqual(before)
      expect(nudge(plate, params, [Infinity, 0]).ok).toBe(false)
      expect(nudge(plate, params, [0, NaN]).ok).toBe(false)
      expect(nudge(plate, params, [1e30, 0]).ok).toBe(false)
    }
  })

  test("11: reading NC line by line locates each mark within 0.01 mm with turn and arbitrary work origin", () => {
    const base = plateOf()
    const plate = {
      ...base,
      setup: {
        ...base.setup,
        stockTurn: -5,
        workOrigin: [-11, 42, -7] as Point3,
      },
    }
    const a = (-5 * Math.PI) / 180
    const expected = [
      [10, 0],
      [0, 10],
      [-10, 0],
      [0, -10],
    ]
    result(plate).marks.forEach((mark, i) => {
      const [u, v] = expected[i]
      const target = [
        60 + u * Math.cos(a) - v * Math.sin(a),
        70 + u * Math.sin(a) + v * Math.cos(a),
        8,
      ]
      const at = [...plate.setup.workOrigin]
      for (const line of mark.program?.split("\n") ?? []) {
        if (line.startsWith("G53") || line.startsWith(";")) continue
        if (!/^G[01] /.test(line)) continue
        for (const [, axis, value] of line.matchAll(
          /([XYZ])(-?\d+(?:\.\d+)?)/g
        )) {
          const index = "XYZ".indexOf(axis)
          at[index] = Number(value) + plate.setup.workOrigin[index]
        }
      }
      expect(
        Math.hypot(...at.map((value, index) => value - target[index]))
      ).toBeLessThan(0.01)
      expect(
        Math.hypot(...mark.at.map((value, index) => value - target[index]))
      ).toBeLessThan(0.01)
    })
  })
})
