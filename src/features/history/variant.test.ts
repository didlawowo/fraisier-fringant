import { expect, test } from "vitest"
import { createOperation } from "@/domain/operations/operation"
import { createPlate, createPlateSetup } from "@/domain/plate/plate"
import type { Stock } from "@/domain/stock/stock"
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

function kept(): WorkspaceState {
  const plate = {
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
  }
  const result = applyCommand(
    {
      plates: [plate],
      selectedPlateId: "plate",
      tools: [],
      stocks: [],
      defaultToolId: null,
      defaultStockId: null,
      project: {
        name: "Variant",
        fileName: "variant.stpnc",
        profile: projectProfileOf([plate]),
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
  for (const change of [{ width: 50 }, { material: "Aluminium" }]) {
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
