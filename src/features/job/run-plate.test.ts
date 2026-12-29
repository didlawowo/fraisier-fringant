import { describe, expect, test } from "vitest"
import { compilePlate } from "@/domain/compile/compile"
import { checkNeighbours } from "@/domain/cutting/neighbours"
import type { ContourSource } from "@/domain/cutting/source"
import { diagnosticOperation } from "@/domain/diagnostics"
import { boxModel, fixtureInstance } from "@/domain/fixtures/definitions"
import { kitForPlate } from "@/domain/fixtures/catalog"
import { createOperation } from "@/domain/operations/operation"
import { createPlate, createPlateSetup } from "@/domain/plate/plate"
import type { Stock } from "@/domain/stock/stock"
import { createHolder, createTool } from "@/domain/tools/tool"
import { runPlate } from "./run-plate"

const stock: Stock = {
  id: "stock-1",
  name: "Aluminium",
  material: "aluminium",
  width: 100,
  depth: 100,
  height: 10,
  color: "#888888",
}

const base = createTool()
const tool = {
  ...base,
  diameter: 2,
  geometry: { ...base.geometry, assemblyGaugeLength: 30 },
  holder: {
    ...createHolder(),
    gaugeLength: 5,
    segments: [{ height: 5, upperDiameter: 8, lowerDiameter: 6 }],
  },
}
const source: ContourSource = {
  kind: "contour",
  shape: { kind: "circle", center: [50, 50], radius: 10 },
  keep: "inside",
  tool: 5,
  overcut: 0.1,
  depthPerPass: 3,
  safeHeight: 25,
  cutFeed: 450,
  plungeFeed: 100,
  spindleSpeed: 12000,
  tabs: { count: 4, width: 4, height: 1 },
  margin: 0.5,
}

const clamp = {
  ...fixtureInstance({
    id: "shared",
    name: "Shared clamp",
    kind: "clamp",
    color: "#808080",
    defaultEnabled: true,
    defaultPosition: [15, 25, 0],
    defaultRotation: [0, 0, 0],
    model: boxModel(2, 2, 3),
  }),
  id: "shared",
}
function cutting(contour: ContourSource = source) {
  return {
    ...createPlate(
      {
        ...createPlateSetup({
          stock: { ...stock, height: 5 },
          stockSource: "assigned",
          fixtures: [],
        }),
        stockAnchor: [10, 20, 0],
        workOrigin: [31, 48, 3],
      },
      [
        createOperation("Circle", contour, {
          id: "cut",
          tools: [{ local: 5, plate: 2 }],
        }),
      ]
    ),
    tools: [{ number: 2, toolId: tool.id }],
  }
}
const support = (fixture = clamp) =>
  createPlate(
    createPlateSetup({
      stock: null,
      stockSource: "assigned",
      fixtures: [fixture],
    })
  )

describe("runPlate shared fixtures", () => {
  test("keeps a real neighbouring clamp but not a clamp from a photo", () => {
    const target = cutting()
    const shared = support()
    const photo = support({
      ...clamp,
      id: "photo",
      position: [120, 25, 0],
      fromPhoto: true,
    })
    const plates = [target, shared, photo]

    const check = checkNeighbours(target, plates, [tool], kitForPlate(target))
    expect(check.holdingOverrides.cut).toBe(true)

    const result = runPlate(target, plates, [tool])
    const fixtureIds = result.plate.setup.fixtures.map((fixture) => fixture.id)

    expect(fixtureIds).toContain("shared")
    expect(fixtureIds).not.toContain("photo")
    expect(target.setup.fixtures).toEqual([])
  })

  test("does not keep a neighbouring clamp whose height is unknown", () => {
    const target = cutting()
    const shared = support()
    const unknown = support({
      ...clamp,
      id: "unknown",
      position: [120, 25, 0],
      heightUnknown: true,
    })
    const plates = [target, shared, unknown]

    const result = runPlate(target, plates, [tool])
    const fixtureIds = result.plate.setup.fixtures.map((fixture) => fixture.id)

    expect(fixtureIds).toContain("shared")
    expect(fixtureIds).not.toContain("unknown")
    expect(target.setup.fixtures).toEqual([])
  })

  test("does not keep a disabled neighbouring clamp", () => {
    const target = cutting()
    const shared = support()
    const off = support({
      ...clamp,
      id: "off",
      position: [120, 25, 0],
      enabled: false,
    })
    const plates = [target, shared, off]

    const result = runPlate(target, plates, [tool])
    const fixtureIds = result.plate.setup.fixtures.map((fixture) => fixture.id)

    expect(fixtureIds).toContain("shared")
    expect(fixtureIds).not.toContain("off")
    expect(target.setup.fixtures).toEqual([])
  })

  test("reports the contour that the neighbouring clamp does not hold", () => {
    const target = cutting()
    const other = createOperation(
      "Other",
      {
        ...source,
        shape: { kind: "circle", center: [80, 80], radius: 15 },
      },
      {
        id: "other",
        tools: [{ local: 5, plate: 2 }],
      }
    )
    const plate = {
      ...target,
      operations: [...target.operations, other],
    }
    // On the piece the second cut frees: it holds the first cut only.
    const plates = [plate, support({ ...clamp, position: [95, 105, 0] })]
    const tools = [tool]
    const check = checkNeighbours(plate, plates, tools, kitForPlate(plate))

    expect(check.holdingOverrides.cut).toBe(true)
    expect(check.holdingOverrides.other).toBe(false)

    const result = runPlate(plate, plates, tools)
    const stockDiagnostics = [
      ...result.neighbours,
      ...compilePlate(result.plate, tools).diagnostics,
    ].filter((diagnostic) => diagnostic.code === "contour-stock-not-held")
    const operations = stockDiagnostics.map((diagnostic) =>
      diagnosticOperation(diagnostic)
    )

    expect(operations).toContain("other")
    expect(operations).not.toContain("cut")
    expect(plate.setup.fixtures).toEqual([])
  })
})
