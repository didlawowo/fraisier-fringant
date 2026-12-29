import { describe, expect, test } from "vitest"
import { kitForPlate } from "../fixtures/catalog"
import { boxModel, fixtureInstance } from "../fixtures/definitions"
import type { FixtureInstance } from "../fixtures/definitions"
import { createOperation } from "../operations/operation"
import { createPlate, createPlateSetup } from "../plate/plate"
import type { Plate } from "../plate/plate"
import type { Point3 } from "../primitives"
import { createHolder, createTool } from "../tools/tool"
import { checkNeighbours } from "./neighbours"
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
  tabs: { count: 0, width: 0, height: 0 },
  margin: 0.5,
}

function fixture(
  name: string,
  position: Point3,
  kind: "clamp" | "other" = "clamp"
) {
  return fixtureInstance({
    id: name,
    name,
    kind,
    color: "#808080",
    defaultEnabled: true,
    defaultPosition: position,
    defaultRotation: [0, 0, 0],
    model: boxModel(2, 2, 3),
  })
}

function target(): Plate {
  return {
    ...createPlate(
      {
        ...createPlateSetup({ stock, stockSource: "assigned", fixtures: [] }),
        stockAnchor: [10, 20, 0],
        workOrigin: [31, 48, 3],
      },
      [
        createOperation("Circle", source, {
          id: "cut",
          tools: [{ local: 5, plate: 2 }],
        }),
      ]
    ),
    name: "Target",
    tools: [{ number: 2, toolId: tool.id }],
  }
}

function neighbour(
  fixtures: FixtureInstance[] = [],
  material: Plate["setup"]["stock"] = null,
  anchor: Point3 = [40, 50, 0]
): Plate {
  return {
    ...createPlate({
      ...createPlateSetup({
        stock: material,
        stockSource: "assigned",
        fixtures,
      }),
      stockAnchor: anchor,
    }),
    name: "Neighbour",
  }
}

const check = (plate: Plate, other: Plate, tools = [tool]) =>
  checkNeighbours(plate, [plate, other], tools, kitForPlate(plate))

describe("neighbour contour clearance", () => {
  test("2: checks neighbour clamps, screws, other mounts and photo uncertainty on a turned stock", () => {
    const original = target()
    const plate = { ...original, setup: { ...original.setup, stockTurn: 5 } }
    const a = (5 * Math.PI) / 180
    const contact: Point3 = [60 + 11 * Math.cos(a), 70 + 11 * Math.sin(a), 5]
    const clamp = fixture("Shared clamp", contact)
    const other = fixture(
      "Stop",
      [60 - 11 * Math.cos(a), 70 - 11 * Math.sin(a), 5],
      "other"
    )
    const result = check(plate, neighbour([clamp, other]))
    expect(result.diagnostics).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "contour-hits-clamp",
          message: expect.stringContaining("Shared clamp"),
          subject: { kind: "operation", operationId: "cut" },
        }),
        expect.objectContaining({
          code: "contour-hits-screw",
          message: expect.stringContaining("Shared clamp"),
        }),
        expect.objectContaining({
          code: "contour-hits-obstacle",
          message: expect.stringContaining("Stop"),
        }),
      ])
    )
    const distant = fixture("Photo mount", [82, 70, 5], "other")
    expect(check(plate, neighbour([distant])).diagnostics).toEqual([])
    expect(
      check(plate, neighbour([{ ...distant, fromPhoto: true }])).diagnostics
    ).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "contour-hits-obstacle",
          message: expect.stringContaining("Photo mount"),
        }),
      ])
    )
    const suppressed = {
      ...plate,
      operations: [{ ...plate.operations[0], suppressed: true }],
    }
    expect(check(suppressed, neighbour([clamp]))).toEqual({
      diagnostics: [],
      holdingOverrides: {},
    })
  })

  test("3: the complete height of neighbouring material is an obstacle but a through void is not", () => {
    const plate = target()
    const material = { ...stock, width: 40, depth: 40, height: 15 }
    const block = neighbour([], material)
    const solid = check(plate, block)
    expect(solid.diagnostics).toContainEqual(
      expect.objectContaining({
        code: "contour-hits-obstacle",
        message: expect.stringContaining("Neighbour"),
      })
    )
    const cutout = {
      ...material,
      cutouts: [{ x: 5, y: 5, width: 30, depth: 30 }],
    }
    expect(check(plate, neighbour([], cutout)).diagnostics).toEqual([])
    const elevated = neighbour([], { ...material, height: 2 }, [40, 50, 18])
    expect(check(plate, elevated).diagnostics).toContainEqual(
      expect.objectContaining({ code: "contour-hits-obstacle" })
    )
    const turned = {
      ...block,
      setup: { ...block.setup, stockTurn: 5, stock: cutout },
    }
    expect(check(plate, turned).diagnostics).toEqual([])
  })

  test("4: only actual neighbour clamp contacts remove the compilation holding error per contour", () => {
    const plate = target()
    const clamp = fixture("Shared support", [15, 25, 0])
    const neighbours = neighbour([clamp])
    const before = structuredClone([plate, neighbours])
    expect(check(plate, neighbours).holdingOverrides).toEqual({ cut: true })
    expect(
      check(plate, neighbour([{ ...clamp, fromPhoto: true }])).holdingOverrides
    ).toEqual({ cut: false })
    expect(
      check(plate, neighbour([{ ...clamp, heightUnknown: true }]))
        .holdingOverrides
    ).toEqual({ cut: false })
    expect(
      check(plate, neighbour([fixture("Floating clamp", [15, 25, 8])]))
        .holdingOverrides
    ).toEqual({ cut: false })
    expect(
      check(plate, neighbour([fixture("Inside clamp", [60, 70, 5])]))
        .holdingOverrides
    ).toEqual({ cut: false })
    const held = { ...plate, setup: { ...plate.setup, fixtures: [clamp] } }
    expect(check(held, neighbours).holdingOverrides).toEqual({ cut: false })
    expect([plate, neighbours]).toEqual(before)
  })

  test("5: separate plates and missing stock or diameter yield no neighbour diagnostics", () => {
    const plate = target()
    const remote = neighbour([], stock, [150, 150, 0])
    expect(check(plate, remote)).toEqual({
      diagnostics: [],
      holdingOverrides: { cut: false },
    })
    expect(
      check({ ...plate, setup: { ...plate.setup, stock: null } }, remote)
    ).toEqual({ diagnostics: [], holdingOverrides: { cut: false } })
    expect(check(plate, remote, [])).toEqual({
      diagnostics: [],
      holdingOverrides: { cut: false },
    })
    expect(
      checkNeighbours(
        plate,
        [remote],
        [{ ...tool, diameter: null }],
        kitForPlate(plate)
      )
    ).toEqual({ diagnostics: [], holdingOverrides: { cut: false } })
    expect(
      checkNeighbours(
        plate,
        [remote],
        [{ ...tool, diameter: NaN }],
        kitForPlate(plate)
      )
    ).toEqual({ diagnostics: [], holdingOverrides: { cut: false } })
  })
})
