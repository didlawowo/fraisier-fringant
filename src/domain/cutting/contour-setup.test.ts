import { expect, test } from "vitest"
import { createPlate, createPlateSetup } from "../plate/plate"
import { createOperation } from "../operations/operation"
import { resolveOperation } from "../operations/kinds"
import { kitForPlate } from "../fixtures/catalog"
import { boxModel, fixtureInstance } from "../fixtures/definitions"
import { createPreset, createTool } from "../tools/tool"
import {
  centreKey,
  cutDepth,
  cutters,
  initialContour,
  loosePartRisk,
  missingRates,
  presetRates,
  reshape,
  startingRates,
  startingTool,
} from "./contour-setup"

const stock = {
  id: "brass",
  name: "Brass",
  material: "Metal",
  width: 100,
  depth: 100,
  height: 2,
  color: "#888",
}
const plate = createPlate(
  createPlateSetup({
    stock,
    stockSource: "assigned",
    fixtures: [
      fixtureInstance({
        id: "hold",
        name: "Clamp",
        kind: "clamp",
        color: "#808080",
        defaultEnabled: true,
        defaultPosition: [5, 5, 2],
        defaultRotation: [0, 0, 0],
        model: boxModel(2, 2, 3),
      }),
    ],
  })
)
const tool = { ...createTool(), diameter: 2 }
const values = {
  spindleSpeed: 10000,
  cutFeed: 350,
  plungeFeed: 70,
  depthPerPass: 0.4,
}
const source = initialContour(plate, stock, "circle", values)
test("6: fewer than two tabs warn", () => {
  expect([0, 1, 2, 3].map(loosePartRisk)).toEqual([true, true, false, false])
})
test("7: through depth follows actual thickness plus overcut", () => {
  expect(source.overcut).toBe(0.1)
  expect(cutDepth(stock, source.overcut)).toBeCloseTo(2.1)
  expect(cutDepth({ ...stock, height: 4 }, source.overcut)).toBeCloseTo(4.1)
})
test("8: missing or disabled feeds and stepdown require explicit input", () => {
  expect(missingRates(presetRates(tool))).toEqual(Object.keys(values))
  const preset = {
    ...createPreset(),
    rpm: 10000,
    feedRate: 350,
    plungeFeed: 70,
    stepdown: 0.4,
  }
  expect(presetRates({ ...tool, presets: [preset] })).toEqual(values)
  const converted = { ...preset, rpm: 10000.0321, feedRate: 350.0017 }
  expect(presetRates({ ...tool, presets: [converted] })).toEqual(values)
  expect(
    missingRates(
      presetRates({
        ...tool,
        presets: [{ ...preset, rpm: 0, feedRate: null, useStepdown: false }],
      })
    )
  ).toEqual(["spindleSpeed", "cutFeed", "depthPerPass"])
})
test("9: only the inner-first order resolves and touching still blocks", () => {
  const binding = { tools: [{ local: source.tool, plate: source.tool }] }
  const outer = createOperation("Disc", source, binding)
  const hole = createOperation(
    "Hole",
    { ...source, shape: reshape(source.shape, { width: 16 }), keep: "outside" },
    binding
  )
  const setup = {
    ...plate.setup,
    stockAnchor: [0, 0, 0] as [number, number, number],
    workOrigin: [0, 0, 2] as [number, number, number],
  }
  function resolve(operations: typeof plate.operations) {
    const project = {
      ...plate,
      setup,
      operations,
      tools: [{ number: source.tool, toolId: tool.id }],
    }
    return operations.map((op) =>
      resolveOperation(op, project, {
        tools: [tool],
        kit: kitForPlate(project),
      })
    )
  }
  expect(
    resolve([hole, outer]).map((result) =>
      result.ok ? null : result.error.code
    )
  ).toEqual([null, null])
  expect(resolve([outer, hole])[1]).toMatchObject({
    ok: false,
    error: { code: "contour-order" },
  })
  const crossing = createOperation(
    "Overlap",
    { ...source, shape: reshape(source.shape, { x: 60 }) },
    binding
  )
  expect(resolve([crossing, outer])[0]).toMatchObject({
    ok: false,
    error: { code: "contour-touches-other-cut" },
  })
})
test("13: visual approval binds shape, stock placement, plate and actual cutter", () => {
  const key = centreKey(plate, source, tool)
  expect(centreKey(plate, source, { ...tool })).toBe(key)
  expect(centreKey({ ...plate, id: "other" }, source, tool)).not.toBe(key)
  expect(
    centreKey(
      { ...plate, setup: { ...plate.setup, stockTurn: 19 } },
      source,
      tool
    )
  ).not.toBe(key)
  expect(
    centreKey(
      { ...plate, setup: { ...plate.setup, stock: { ...stock, height: 7 } } },
      source,
      tool
    )
  ).not.toBe(key)
  for (const change of [{ x: 51 }, { width: 24 }])
    expect(
      centreKey(
        plate,
        { ...source, shape: reshape(source.shape, change) },
        tool
      )
    ).not.toBe(key)
  expect(centreKey(plate, source, { ...tool, id: "other" })).not.toBe(key)
  expect(centreKey(plate, source, { ...tool, diameter: 3 })).not.toBe(key)
})

test("only straight tools are offered for a cut, the widest first", () => {
  const of = (kind: string, diameter: number) => ({
    ...createTool(),
    id: kind,
    kind,
    diameter,
  })
  const shaped = ["ball end mill", "chamfer mill", "thread mill", "engraving"]
  const tools = [...shaped.map((kind) => of(kind, 6)), of("flat end mill", 1)]
  expect(cutters([...tools, of("End_Mill", 3)]).map((t) => t.id)).toEqual([
    "End_Mill",
    "flat end mill",
  ])
})

const cutter = (
  id: string,
  diameter: number,
  fluteLength: number | null,
  preset: string
) => {
  const base = createTool()
  return {
    ...base,
    id,
    diameter,
    geometry: { ...base.geometry, fluteLength },
    presets: [
      {
        ...createPreset(),
        name: preset,
        rpm: 10000,
        feedRate: 300,
        plungeFeed: 60,
        stepdown: 0.2,
      },
    ],
  }
}

test("a new contour starts with a tool that suits the stock", () => {
  const thick = { ...stock, height: 6 }
  const tools = [
    cutter("surfacing", 25.4, 5, "Metal"),
    cutter("short", 3, 5, "Metal"),
    cutter("wood", 3, 20, "Wood"),
    cutter("right", 2, 12, "Metal"),
  ]
  expect(startingTool(tools, thick, "circle")?.tool.id).toBe("right")
  expect(startingTool(tools, stock, "circle")?.tool.id).toBe("short")
  expect(startingTool(tools.slice(0, 3), thick, "circle")).toBeNull()
  expect(
    startingTool(tools, { ...thick, material: "Unknown" }, "circle")
  ).toBeNull()
})

test("rates come from the stock's own metal, never from another's", () => {
  const [preset] = cutter("o-flute", 2, 20, "Aluminum").presets
  const aluminium = { ...preset, stepdown: 0.2 }
  const brass = { ...preset, name: "Brass", stepdown: 0.1 }
  const mill = { ...createTool(), diameter: 2, presets: [aluminium, brass] }
  const depth = (material: string, name = "Stock") =>
    startingTool([mill], { ...stock, name, material }, "circle")?.values
      .depthPerPass
  expect(depth("Aluminum")).toBe(0.2)
  expect(depth("Brass")).toBe(0.1)
  expect(depth("Metal", "Brass")).toBe(0.1)
  expect(depth("Metal", "Aluminium 6061")).toBe(0.2)
  expect(depth("Metal", "Chute de laiton")).toBe(0.1)
  expect(depth("Metal", "Acier")).toBeUndefined()
  // A metal nothing names takes none of those named for another.
  for (const name of ["Stock", "304L", "Inconel", "Fer plat"])
    expect(depth("Metal", name)).toBeUndefined()
  expect(depth("Steel")).toBeUndefined()
  expect(startingRates(mill, { ...stock, material: "Steel" })).toEqual({})
  // Rates for no material would break it in a metal; those for carbon are not for any.
  const given = (name: string, material: string) =>
    startingRates(
      { ...mill, presets: [{ ...preset, name }] },
      { ...stock, material }
    ).depthPerPass
  expect(given("Default", "Wood")).toBe(0.2)
  for (const material of ["Metal", "Unspecified", "PCB"])
    expect(given("Default", material)).toBeUndefined()
  expect(given("Carbon Fiber", "Wood")).toBeUndefined()
})
