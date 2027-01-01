import { expect, test } from "vitest"
import type { ContourSource } from "@/domain/cutting/source"
import { boxModel, fixtureInstance } from "@/domain/fixtures/definitions"
import { createOperation } from "@/domain/operations/operation"
import { createPlate, createPlateSetup } from "@/domain/plate/plate"
import type { Plate } from "@/domain/plate/plate"
import type { Stock } from "@/domain/stock/stock"
import { createHolder, createTool } from "@/domain/tools/tool"
import type { Tool } from "@/domain/tools/tool"
import { projectProfileOf } from "@/domain/workspace/project-profile"
import { versionsOf } from "@/domain/workspace/versions"
import { applyCommand } from "@/domain/workspace/workspace"
import type { WorkspaceState } from "@/domain/workspace/workspace"
import { variantEffects } from "./variant"

const stock: Stock = {
  id: "stock",
  name: "Brass",
  material: "Brass",
  width: 100,
  depth: 100,
  height: 3,
  color: "#808080",
}

const importing = (): Plate => ({
  ...createPlate(
    createPlateSetup({ stock, stockSource: "assigned", fixtures: [] }),
    [
      createOperation(
        "Import",
        { kind: "file", nc: "G90 G21\nG1 X90 Y90 Z-1 F100", park: false },
        { id: "import", tools: [] }
      ),
    ]
  ),
  id: "plate",
})

function kept(
  plates: Plate[] = [importing()],
  tools: Tool[] = []
): WorkspaceState {
  const result = applyCommand(
    {
      plates,
      selectedPlateId: plates[0].id,
      tools,
      stocks: [],
      defaultToolId: null,
      defaultStockId: null,
      project: {
        name: "Variant",
        fileName: "variant.stpnc",
        profile: projectProfileOf(plates),
      },
      heightMaps: {},
      ruleSettings: {},
    },
    { type: "version.keep", id: "v1", parentId: null, name: "v1", createdAt: 1 }
  )
  if (!result.ok) throw new Error(result.error)
  return result.value
}

test("an imported program is to check once its stock is another", () => {
  const state = kept()
  const [version] = versionsOf(state)
  for (const change of [
    { width: 50 },
    { material: "Aluminium" },
    { name: "Laiton" },
  ]) {
    const effects = variantEffects(state, version, {
      plate: { ...stock, ...change },
    })
    if (!effects.ok) throw new Error("No variant")
    expect(effects.value.operations).toMatchObject([
      { operation: { id: "import" }, check: true },
    ])
  }
})

test("nothing is to check while the stock stays as it was", () => {
  const state = kept()
  const [version] = versionsOf(state)
  const effects = variantEffects(state, version, { plate: { ...stock } })
  if (!effects.ok) throw new Error("No variant")
  expect(effects.value.operations.some(({ check }) => check)).toBe(false)
})

test("nothing is to check for a stock only drawn otherwise", () => {
  const state = kept()
  const [version] = versionsOf(state)
  const effects = variantEffects(state, version, {
    plate: { ...stock, id: "other", color: "#ffffff" },
  })
  if (!effects.ok) throw new Error("No variant")
  expect(effects.value.operations.some(({ check }) => check)).toBe(false)
})

const base = createTool()
const mill: Tool = {
  ...base,
  diameter: 2,
  geometry: { ...base.geometry, assemblyGaugeLength: 30 },
  holder: {
    ...createHolder(),
    gaugeLength: 5,
    segments: [{ height: 5, upperDiameter: 8, lowerDiameter: 6 }],
  },
}
const circle: ContourSource = {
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

/** A piece cut in a circle, and the one beside it, whose clamp is all that holds both. */
function neighbours() {
  const cut: Plate = {
    ...createPlate(
      {
        ...createPlateSetup({ stock, stockSource: "assigned", fixtures: [] }),
        stockAnchor: [0, 0, 0],
      },
      [
        createOperation("Circle", circle, {
          id: "cut",
          tools: [{ local: 5, plate: 2 }],
        }),
      ]
    ),
    id: "cut-plate",
    tools: [{ number: 2, toolId: mill.id }],
  }
  const clamp = fixtureInstance({
    id: "shared",
    name: "Shared clamp",
    kind: "clamp",
    color: "#808080",
    defaultEnabled: true,
    defaultPosition: [5, 5, 3],
    defaultRotation: [0, 0, 0],
    model: boxModel(2, 2, 3),
  })
  const beside: Plate = {
    ...createPlate({
      ...createPlateSetup({
        stock: { ...stock, id: "beside", width: 20, height: 9 },
        stockSource: "assigned",
        fixtures: [clamp],
      }),
      stockAnchor: [-30, 0, 0],
    }),
    id: "beside-plate",
  }
  return kept([cut, beside], [mill])
}

test("a cut that only another piece's clamp holds is not to redo", () => {
  const state = neighbours()
  const [version] = versionsOf(state)
  const effects = variantEffects(state, version, {
    "cut-plate": { ...stock, width: 101 },
  })
  if (!effects.ok) throw new Error("No variant")
  expect(effects.value.operations).toMatchObject([
    { operation: { id: "cut" }, problem: null },
  ])
})

test("tells of the cut that a neighbour's new size stops", () => {
  const state = neighbours()
  const [version] = versionsOf(state)
  const wide = { ...stock, id: "beside", width: 90, height: 9 }
  const effects = variantEffects(state, version, { "beside-plate": wide })
  if (!effects.ok) throw new Error("No variant")
  const [told] = effects.value.operations
  expect(told.operation.id).toBe("cut")
  expect(told.problem).not.toBeNull()
})
