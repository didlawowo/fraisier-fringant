import { describe, expect, test } from "vitest"
import type { BedPiece } from "@/domain/fixtures/bed-pieces"
import type { Stock } from "@/domain/stock/stock"
import { applyMeasure } from "@/domain/probing/tasks/measure/apply"
import type { PieceReport } from "@/domain/probing/tasks/measure/report"
import { projectProfileOf } from "../workspace/project-profile"
import { applyCommand } from "../workspace/workspace"
import type { WorkspaceState } from "../workspace/workspace"
import { photoCommands } from "./photo-plates"
import { createPlate, createPlateSetup, PlateSetupSchema } from "./plate"
import type { Plate, PlateSetup } from "./plate"
import { withProbedStock } from "./probed-stock"
import { setupItem } from "./setup-items"

const stock: Stock = {
  id: "stock",
  name: "Aluminium",
  material: "aluminium",
  width: 150,
  depth: 100,
  height: 4,
  color: "#888888",
}

function setup(patch: Partial<PlateSetup> = {}): PlateSetup {
  return {
    ...createPlateSetup({ stock, stockSource: "assigned", fixtures: [] }),
    stockAnchor: [0, 0, 0],
    workOrigin: [0, 0, 4],
    stockRelativeTo: null,
    workOriginAnchor: null,
    ...patch,
  }
}

function plate(patch: Partial<PlateSetup> = {}): Plate {
  return { ...createPlate(setup(patch)), id: "plate" }
}

function workspace(value: Plate): WorkspaceState {
  return {
    plates: [value],
    selectedPlateId: value.id,
    tools: [],
    stocks: [],
    defaultToolId: null,
    defaultStockId: null,
    project: {
      name: "Stock lock",
      fileName: "stock-lock.stpnc",
      profile: projectProfileOf([value]),
    },
    heightMaps: {},
    ruleSettings: {},
  }
}

function dispatch(
  state: WorkspaceState,
  command: Parameters<typeof applyCommand>[1]
) {
  const result = applyCommand(state, command)
  if (!result.ok) throw new Error(result.error)
  return result.value
}

const photoPiece: BedPiece = {
  corner: [10, 20],
  width: 150,
  depth: 100,
  square: true,
  cropped: false,
  cutouts: [],
}

function measuredReport(value: Plate): PieceReport {
  return {
    plateId: value.id,
    estimate: {
      corner: [10, 20],
      placed: [true, true],
      turn: null,
      turnConfirmed: false,
      width: { value: stock.width, measured: true },
      depth: { value: stock.depth, measured: true },
      cutouts: [],
    },
  } as unknown as PieceReport
}

describe("stock lock", () => {
  test("the saved setup field is optional and the command locks and unlocks", () => {
    expect(PlateSetupSchema.parse(setup()).stockLocked).toBeUndefined()
    const initial = workspace(plate())
    const locked = dispatch(initial, {
      type: "stock.lock",
      plateId: "plate",
      locked: true,
    })
    expect(locked.plates[0].setup.stockLocked).toBe(true)
    const unlocked = dispatch(locked, {
      type: "stock.lock",
      plateId: "plate",
      locked: false,
    })
    expect(unlocked.plates[0].setup.stockLocked).toBe(false)
  })

  test("a plate without stock refuses the lock command", () => {
    const empty = plate({ stock: null, stockSource: "unspecified" })
    expect(
      applyCommand(workspace(empty), {
        type: "stock.lock",
        plateId: empty.id,
        locked: true,
      })
    ).toEqual({ ok: false, error: "The plate has no stock to lock." })
  })

  test("a locked stock refuses manual moves but the design still moves", () => {
    const locked = dispatch(workspace(plate()), {
      type: "stock.lock",
      plateId: "plate",
      locked: true,
    })
    const value = locked.plates[0]
    expect(setupItem(value.setup, { kind: "stock" })).toMatchObject({
      fixed: "Stock is locked. Unlock it to move it.",
      locked: true,
    })
    expect(
      applyCommand(locked, {
        type: "plate.moveItem",
        plateId: value.id,
        item: { kind: "stock" },
        delta: [1, 2, 0],
      })
    ).toEqual({ ok: false, error: "Stock is locked. Unlock it to move it." })
    const moved = dispatch(locked, {
      type: "plate.moveItem",
      plateId: value.id,
      item: { kind: "design" },
      delta: [1, 2, 0],
    })
    expect(moved.plates[0].setup.stockAnchor).toEqual([0, 0, 0])
    expect(moved.plates[0].setup.workOrigin.slice(0, 2)).toEqual([1, 2])
  })

  test("a measured move and a corner probe place a locked stock without unlocking it", () => {
    const locked = dispatch(workspace(plate()), {
      type: "stock.lock",
      plateId: "plate",
      locked: true,
    })
    const value = locked.plates[0]
    const measured = dispatch(locked, {
      type: "plate.moveItem",
      plateId: value.id,
      item: { kind: "stock" },
      delta: [1, 2, 0],
      measured: true,
    })
    expect(measured.plates[0].setup.stockAnchor).toEqual([1, 2, 0])
    expect(measured.plates[0].setup.stockLocked).toBe(true)
    const probed = withProbedStock(value.setup, "front-left", [5, 6], 5)
    if (!probed.ok) throw new Error(probed.error)
    expect(probed.value.stockAnchor).toEqual([5, 6, 0])
    expect(probed.value.stock?.height).toBe(5)
    expect(probed.value.stockLocked).toBe(true)
  })

  test("a measure applies entirely to a locked plate", () => {
    const locked = dispatch(workspace(plate()), {
      type: "stock.lock",
      plateId: "plate",
      locked: true,
    })
    const value = locked.plates[0]
    const command = applyMeasure([measuredReport(value)], [value])
    expect(command).not.toBeNull()
    if (!command) throw new Error("No measure command")
    const measured = dispatch(locked, command)
    expect(measured.plates[0].setup.stockAnchor).toEqual([10, 20, 0])
    expect(measured.plates[0].setup.workOrigin).toEqual([10, 20, 4])
    expect(measured.plates[0].setup.stockLocked).toBe(true)
  })

  test("a new photo leaves a locked stock in place", () => {
    const value = plate({ stockLocked: true })
    const result = photoCommands(
      value.setup,
      {
        added: [],
        moved: [{ plate: value, piece: photoPiece, place: [30, 40] }],
        clamps: [],
        found: new Set(),
      },
      "From the photo"
    )
    expect(result).toEqual({
      ok: true,
      value: [{ type: "plate.select", plateId: value.id }],
    })
  })
})
