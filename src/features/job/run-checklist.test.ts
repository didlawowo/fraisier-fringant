import { centreKey, unconfirmedCut } from "@/domain/cutting/contour-setup"
import { describe, expect, test } from "vitest"
import { createPlate, createPlateSetup } from "@/domain/plate/plate"
import { i18n } from "@/i18n/renderer"
import type { Stock } from "@/domain/stock/stock"
import { runPlate } from "./run-plate"
import { compilePlate } from "@/domain/compile/compile"
import { boxModel, fixtureInstance } from "@/domain/fixtures/definitions"
import { createOperation } from "@/domain/operations/operation"
import { createTool, createHolder } from "@/domain/tools/tool"
import type { ContourSource } from "@/domain/cutting/source"
import {
  evaluateRunChecklist,
  neighboursClear,
  operationsCurrent,
  platesClear,
  probeClear,
} from "./run-checklist"
import type { RunContext } from "./run-checklist"
import { STOCK } from "@/domain/probing/tasks/origin/reach"

const t = i18n.getFixedT("en", "job")

const stock: Stock = {
  id: "stock-1",
  name: "Aluminium",
  material: "aluminium",
  width: 100,
  depth: 100,
  height: 10,
  color: "#888888",
}

const plate = createPlate(createPlateSetup({ stock, stockSource: "assigned" }))

/** The row reads only the plate and the conflict; the rest of the checklist's context is noise. */
const context = (fields: Pick<RunContext, "plate" | "stockConflict">) =>
  fields as RunContext

describe("the plates-clear check", () => {
  test("waits for a plate", () => {
    expect(
      platesClear.show(context({ plate: null, stockConflict: null }), t)
    ).toEqual({ status: "pending", reason: "Waits for a plate." })
  })

  test("passes when no plate's stock touches the plate's own", () => {
    expect(
      platesClear.show(context({ plate, stockConflict: null }), t)
    ).toEqual({ status: "pass" })
  })

  test("fails, naming the plate it touches, with Prepare as the way there", () => {
    const result = platesClear.show(
      context({ plate, stockConflict: "Plate 2" }),
      t
    )
    expect(result.status).toBe("fail")
    expect(result.reason).toBe(
      "Its stock touches Plate 2's; separate them on the bed."
    )
    expect(result.fix).toMatchObject({ kind: "prepare" })
  })
})

describe("the probe-clear check", () => {
  const corner = {
    ...plate,
    operations: [
      { id: "first", name: "Facing" },
      { id: "op", name: "Outside corner" },
    ],
  }
  const at = [0, 0, 0]
  const check = (hazards: object[], piece = STOCK) =>
    probeClear.show(
      {
        plate: corner,
        probeReach: [{ operationId: "op", piece, hazards }],
      } as unknown as RunContext,
      t
    )
  const reason = (hazard: object, piece?: string) =>
    check([{ at, ...hazard }], piece).reason

  test("passes without a hazard and waits for a plate", () => {
    const clear = { plate, probeReach: [] } as unknown as RunContext
    expect(probeClear.show(clear, t)).toEqual({ status: "pass" })
    const none = { plate: null, probeReach: [] } as unknown as RunContext
    expect(probeClear.show(none, t)).toEqual({
      status: "pending",
      reason: "Waits for a plate.",
    })
    expect(probeClear).toMatchObject({
      id: "probe-clear",
      label: "check.probeClear",
    })
  })

  test("a hazard the model has hit blocks Run; one only near it warns", () => {
    const near = { kind: "lands-on", blocking: false, at, name: "Clamp" }
    const hit = { kind: "start-off", blocking: true, at }
    expect(check([near])).toMatchObject({ status: "pass", warning: true })
    expect(check([near]).fix).toMatchObject({ kind: "prepare" })
    expect(check([near, hit])).toMatchObject({
      status: "fail",
      reason: expect.stringMatching(/starts off the stock's top/),
      fix: { kind: "prepare" },
    })
  })

  test("names the operation, the piece it probes and what the probe could hit", () => {
    expect(reason({ kind: "start-off", blocking: true }, "Top clamp")).toBe(
      "Outside corner: the probe starts off Top clamp's top, so its first touch finds nothing there. Pick the start on it again."
    )
    expect(reason({ kind: "start-off", blocking: false })).toMatch(
      /^Outside corner: the probe starts less than 10 mm inside the sides of the stock/
    )
    expect(
      reason({ kind: "lands-on-piece", blocking: true, distance: 25.2 })
    ).toBe(
      "Outside corner: the probe comes down on the stock's side. Set that distance to at least 26 mm, then pick the start again."
    )
    expect(
      reason({ kind: "lands-on-piece", blocking: false, distance: 26 })
    ).toMatch(/less than 10 mm beside the stock's side.* at least 26 mm/)
    expect(
      reason({ kind: "below-piece", blocking: true, thickness: 1.5 })
    ).toMatch(/below the stock, only 1.5 mm thick.*Set Depth under 1.5 mm/)
    expect(
      reason({ kind: "lands-on", blocking: true, name: "Plate 2" })
    ).toMatch(/^Outside corner: the probe comes down on Plate 2\./)
    expect(
      reason({ kind: "lands-on", blocking: false, name: STOCK }, "Top clamp")
    ).toMatch(/less than 10 mm from the stock,/)
    expect(reason({ kind: "out-of-travel", blocking: false })).toMatch(
      /beyond the machine's working area/
    )
  })
})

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

const clamp = fixtureInstance({
  id: "shared",
  name: "Shared clamp",
  kind: "clamp",
  color: "#808080",
  defaultEnabled: true,
  defaultPosition: [15, 25, 0],
  defaultRotation: [0, 0, 0],
  model: boxModel(2, 2, 3),
})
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
function preflight(
  other: typeof plate,
  contour = source,
  unconfirmed: RunContext["unconfirmed"] = null
) {
  const original = cutting(contour)
  const prepared = runPlate(original, [original, other], [tool])
  const compiled = compilePlate(prepared.plate, [tool])
  const checklist = evaluateRunChecklist(
    {
      ...prepared,
      compiled,
      unconfirmed,
      diagnostics: compiled.diagnostics,
    } as RunContext,
    t,
    [neighboursClear, operationsCurrent]
  )
  return { ...checklist, compiled }
}
const support = (fixture = clamp) =>
  createPlate(
    createPlateSetup({
      stock: null,
      stockSource: "assigned",
      fixtures: [fixture],
    })
  )
describe("contour preflight", () => {
  test("1: blocks and names the cut and neighbouring clamp, screw or stock", () => {
    const hit = preflight(support({ ...clamp, position: [71, 70, 5] }))
    expect(hit.ready).toBe(false)
    expect(hit.blocker).toMatch(/Circle.*Shared clamp/)
    expect(hit.checks[0].result.fix).toMatchObject({
      kind: "prepare",
      search: { operation: "cut" },
    })
    const target = cutting()
    const other = support({ ...clamp, position: [71, 70, 5] })
    expect(
      runPlate(target, [target, other], [tool]).neighbours.map((d) => d.code)
    ).toEqual(
      expect.arrayContaining(["contour-hits-clamp", "contour-hits-screw"])
    )
    const material = preflight({
      ...plate,
      name: "Walnut",
      setup: { ...plate.setup, stockAnchor: [10, 20, 0] },
    })
    expect(material.blocker).toMatch(/Circle.*Walnut/)
  })
  test("2: only real shared contact restores the contour program", () => {
    const held = preflight(support())
    expect(
      held.compiled.diagnostics.filter((d) => d.severity === "error")
    ).toEqual([])
    expect(held.ready).toBe(true)
    expect(held.compiled.program.source).toContain("M3")
    for (const fixture of [
      { ...clamp, fromPhoto: true },
      { ...clamp, heightUnknown: true },
      { ...clamp, enabled: false },
    ]) {
      const missing = preflight(support(fixture))
      expect(missing.ready).toBe(false)
      expect(
        missing.compiled.diagnostics.some(
          (d) => d.code === "contour-stock-not-held"
        )
      ).toBe(true)
    }
  })
  test("3: a cut warns, without blocking, until its centre as it stands is confirmed", () => {
    const cut = cutting(source)
    const key = centreKey(cut, source, tool)
    const { id } = cut.operations[0]
    const warned = (confirmed: Record<string, string>, on = cut) => {
      const pending = unconfirmedCut(on, confirmed, () => tool)
      const result = preflight(support(), source, pending)
      expect(result.ready).toBe(true)
      return result.checks[0].result
    }
    expect(warned({})).toMatchObject({
      warning: true,
      reason: expect.stringContaining("Circle"),
    })
    expect(warned({ [id]: key }).warning).toBeUndefined()
    const moved = {
      ...cut,
      setup: {
        ...cut.setup,
        stockAnchor: [1, 2, 0] as [number, number, number],
      },
    }
    expect(warned({ [id]: key }, moved).warning).toBe(true)
  })
})
