import { kitForPlate } from "@/domain/fixtures/catalog"
import { createPlate, createPlateSetup } from "@/domain/plate/plate"
import type { Plate } from "@/domain/plate/plate"
import type { Stock } from "@/domain/stock/stock"
import { createTool } from "@/domain/tools/tool"
import type { Tool } from "@/domain/tools/tool"
import { fixtureInstance } from "@/domain/fixtures/definitions"
import { checkpointOf } from "@/domain/probing/tasks/measure/checkpoint"
import { reportOf } from "@/domain/probing/tasks/measure/report"
import {
  checkRows,
  placementKey,
  reopen,
  targetProgram,
  verifiedReadings,
} from "./reopen"
import type { CheckPiece } from "@/domain/probing/tasks/measure/quick-check"
import type { MeasureContext } from "@/domain/probing/tasks/measure/program"

import { worldOf } from "@/domain/probing/tasks/measure/world"
import type { World } from "@/domain/probing/tasks/measure/world"

import { describe, expect, test } from "vitest"

const probe: Tool = {
  ...createTool(),
  id: "probe",
  name: "3D probe",
  kind: "probe",
  diameter: 2,
  probe: { touch: "xyz", pointer: false },
}

/** A plate holding one piece whose front-left bottom corner is at X, Y on the bed. */
function plateOf(
  id: string,
  [x, y]: [number, number],
  stock: Partial<Stock>
): Plate {
  const piece: Stock = {
    id: `stock-${id}`,
    name: id,
    material: "aluminium",
    width: 90,
    depth: 60,
    height: 5,
    color: "#888888",
    ...stock,
  }
  const setup = createPlateSetup({
    stock: piece,
    stockSource: "assigned",
    fixtures: [],
  })
  const bare = createPlate({
    ...setup,
    stockAnchor: [x, y, setup.stockAnchor[2]],
    fixtures: [],
  })
  const anchors = kitForPlate(bare).factoryAnchors(null)
  return { ...bare, id, name: id, setup: { ...bare.setup, anchors } }
}

/** Two pieces apart from each other; the second has a cut-out open on none of its sides. */
const plates = [
  plateOf("first", [15, 20], {}),
  plateOf("second", [15, 105], {
    width: 120,
    depth: 80,
    cutouts: [{ x: 40, y: 20, width: 45, depth: 40 }],
  }),
]
const kit = kitForPlate(plates[0])
const context: MeasureContext = { plates, kit, probe }

function sceneWorld(): World {
  const made = worldOf(plates, kit, probe)
  if (!made.ok) throw new Error(JSON.stringify(made.missing))
  return made.world
}

const fresh = sceneWorld()
const world: World = {
  ...fresh,
  pieces: fresh.pieces.map((piece) => ({
    ...piece,
    tops: [{ at: [30, 40], z: 5 }],
  })),
}
const checkpoint = checkpointOf({
  world,
  key: placementKey(plates),
  at: 1,
  interrupted: null,
})
const record = { checkpoint, ball: world.ball }
const plan = { programs: [], unreachable: [] }
const same: CheckPiece = {
  plateId: "first",
  name: "first",
  status: "same",
  top: -0.125,
  edges: [],
}

describe("reopening a measured bed", () => {
  test("3. shows the absolute difference and retains the reference", () => {
    const offer = reopen(record, context, fresh, false)
    if (offer.kind !== "check") throw new Error(offer.kind)
    expect(offer.kept.pieces).toEqual(world.pieces)
    expect(checkRows({ ...offer, results: [same] })).toEqual([
      expect.objectContaining({ delta: 0.125, remeasure: false }),
    ])
  })
  test("4. only the moved plate is measured again", () => {
    const moved: CheckPiece = {
      ...same,
      plateId: "second",
      status: "moved",
      edges: [{ wall: world.pieces[1].outer.left, off: -0.45 }],
    }
    const rows = checkRows({
      kind: "check",
      kept: world,
      plan,
      results: [same, moved],
    })
    expect(rows.filter((row) => row.remeasure)).toEqual([
      expect.objectContaining({ plateId: "second", delta: 0.45 }),
    ])
    const start = verifiedReadings(
      { kind: "check", kept: world, plan, results: [same, moved] },
      fresh
    )
    expect(start.pieces[0]).toBe(world.pieces[0])
    expect(start.pieces[1]).toBe(fresh.pieces[1])
    const program = targetProgram(context, fresh, "second")
    expect(program?.shots.every((shot) => shot.plateId === "second")).toBe(true)
  })
  test("5. a piece without clearance never gets a verdict", () => {
    const thin = {
      ...fresh,
      pieces: fresh.pieces.map((piece) => ({ ...piece, thickness: 1 })),
    }
    const offer = reopen(record, context, thin, false)
    if (offer.kind !== "check") throw new Error(offer.kind)
    expect(offer.plan.programs).toHaveLength(0)
    expect(
      checkRows(offer).map((row) => [row.status, row.remeasure, row.delta])
    ).toEqual([
      ["unreachable", true, null],
      ["unreachable", true, null],
    ])
  })
  test("6. skipping leaves readings unverified", () => {
    expect(reopen(record, context, fresh, true)).toEqual({ kind: "unverified" })
  })
  test("9. size, placement and fixture changes each refuse resume", () => {
    const saved = {
      ...record,
      checkpoint: { ...checkpoint, interrupted: "first" },
    }
    expect(reopen(saved, context, fresh, false).kind).toBe("resume")
    const { setup } = plates[0]
    for (const patch of [
      { stock: { ...setup.stock!, width: 91 } },
      { stockAnchor: [18, 20, 0] as [number, number, number] },
      { fixtures: [fixtureInstance(kit.definitions()[0])] },
    ]) {
      const changed = {
        ...context,
        plates: [{ ...plates[0], setup: { ...setup, ...patch } }, plates[1]],
      }
      expect(reopen(saved, changed, fresh, false)).toEqual({ kind: "changed" })
    }
  })
  test("a measure of one piece leaves the other out of what it missed", () => {
    const only = reportOf(fresh, true, "first")
    expect(only[0].plateId).toBe("first")
    expect(only[0].outside).toBe(false)
    expect(only[0].unmeasured).not.toHaveLength(0)
    expect(only[1].plateId).toBe("second")
    expect(only[1].outside).toBe(true)
    expect(only[1].unmeasured).toEqual([])
    const all = reportOf(fresh, true)
    expect(all.map(({ outside }) => outside)).toEqual([false, false])
    for (const piece of all) {
      expect(piece.unmeasured).not.toHaveLength(0)
    }
  })
})
