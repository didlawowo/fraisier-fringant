import { describe, expect, test } from "vitest"
import { resolveOperation, kindOf } from "../operations/kinds"
import { compilePlate } from "../compile/compile"
import { plateWorkArea } from "../compile/toolpath-bounds"
import { checkDesignRules } from "../design-rules/check"
import { createOperation, OperationSourceSchema } from "../operations/operation"
import { createPlate, createPlateSetup } from "../plate/plate"
import type { Plate } from "../plate/plate"
import { createTool, createHolder } from "../tools/tool"
import type { Tool } from "../tools/tool"
import { kitForPlate } from "../fixtures/catalog"
import { boxModel, fixtureInstance } from "../fixtures/definitions"
import type { Point3 } from "../primitives"
import { planContour } from "./contour"
import type { ContourSource } from "./source"
import { WorkspaceStore } from "../../app/workspace/store"
import { projectProfileOf } from "../workspace/project-profile"
import {
  PROJECT_SCHEMA_VERSION,
  ProjectDocumentSchema,
  projectDocument,
} from "../../formats/project/document"
import { decodeProject, encodeProject } from "../../formats/project/project"
import { encodeStepNc } from "../../formats/project/step-nc"
import { createI18n } from "../../i18n/core"
import { createShownText } from "../../i18n/shown-text"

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

function clamp(name: string, position: Point3) {
  return fixtureInstance({
    id: name,
    name,
    kind: "clamp",
    color: "#808080",
    defaultEnabled: true,
    defaultPosition: position,
    defaultRotation: [0, 0, 0],
    model: boxModel(2, 2, 3),
  })
}

function plateOf(params = source): Plate {
  const operation = createOperation("Circle", params, {
    id: "cut",
    tools: [{ local: 5, plate: 2 }],
  })
  const setup = createPlateSetup({
    stock,
    stockSource: "assigned",
    fixtures: [clamp("Holding clamp", [15, 25, 5])],
  })
  return {
    ...createPlate(
      { ...setup, stockAnchor: [10, 20, 0], workOrigin: [10, 20, 5] },
      [operation]
    ),
    name: "Plate",
    tools: [{ number: 2, toolId: tool.id }],
  }
}
function resolve(plate: Plate, tools: readonly Tool[] = [tool]) {
  return resolveOperation(plate.operations[0], plate, {
    kit: kitForPlate(plate),
    tools,
  })
}
function ncOf(plate: Plate, tools: readonly Tool[] = [tool]) {
  const result = resolve(plate, tools)
  if (!result.ok) throw new Error(result.error.message)
  return result.value.nc
}

describe("contour operation", () => {
  test("validates the stored parameters and registers a generated machining kind", () => {
    expect(OperationSourceSchema.parse(source)).toEqual(source)
    for (const patch of [
      { safeHeight: 0 },
      { depthPerPass: 0 },
      { tool: -1 },
      { margin: 0 },
      { spindleSpeed: 0 },
      { thickness: 5 },
      { toolDiameter: 2 },
    ])
      expect(
        OperationSourceSchema.safeParse({ ...source, ...patch }).success
      ).toBe(false)
    expect(
      OperationSourceSchema.safeParse({
        ...source,
        shape: { kind: "rectangle", min: [10, 20], max: [5, 30] },
      }).success
    ).toBe(false)
    const operation = plateOf().operations[0]
    const kind = kindOf(operation)
    expect([
      kind.kind,
      kind.phase(operation),
      kind.generated,
      kind.verbatim,
      kind.tools?.(operation),
    ]).toEqual(["contour", "machining", true, false, [5]])
  })

  test.each([
    source,
    {
      ...source,
      keep: "outside" as const,
      shape: {
        kind: "rectangle" as const,
        min: [30, 30] as [number, number],
        max: [70, 70] as [number, number],
        cornerRadius: 4,
      },
    },
  ])(
    "writes every planned move and feed, with relative arc centres",
    (params) => {
      const plate = plateOf(params)
      const plan = planContour({
        ...params,
        toolDiameter: 2,
        topZ: 0,
        thickness: 5,
        safeZ: 25,
      })
      if (!plan.ok) throw new Error(plan.error)
      const lines = ncOf(plate).split("\n")
      expect(lines.slice(0, 5)).toEqual([
        "G21 G90 G17 G94",
        "T5 M6",
        `G0 X${Number(plan.value.start[0].toFixed(4))} Y${Number(plan.value.start[1].toFixed(4))}`,
        "G0 Z25",
        "M3 S12000",
      ])
      expect(lines.length).toBe(plan.value.moves.length + 6)
      for (const [index, move] of plan.value.moves.entries()) {
        const row = lines[index + 5]
        const words = Object.fromEntries(
          [...row.matchAll(/([A-Z])(-?\d+(?:\.\d+)?)/g)].map((match) => [
            match[1],
            Number(match[2]),
          ])
        )
        let code = 0
        if (move.kind === "line") code = 1
        if (move.kind === "arc") code = move.clockwise ? 2 : 3
        expect(words.G).toBe(code)
        expect(words.Z).toBeCloseTo(move.to[2], 4)
        if (move.from[0] !== move.to[0] || move.from[1] !== move.to[1]) {
          expect(words.X).toBeCloseTo(move.to[0], 4)
          expect(words.Y).toBeCloseTo(move.to[1], 4)
        } else {
          expect(words.X).toBeUndefined()
          expect(words.Y).toBeUndefined()
        }
        if (move.kind !== "rapid") expect(words.F).toBe(move.feed)
        if (move.kind === "arc") {
          expect(words.I).toBeCloseTo(move.center[0] - move.from[0], 4)
          expect(words.J).toBeCloseTo(move.center[1] - move.from[1], 4)
        }
      }
      expect(lines.at(-2)).toBe("G0 Z25")
      expect(lines.at(-1)).toBe("M5")
      const compiled = compilePlate(plate, [tool])
      expect(compiled.mode).toBe("compose")
      expect(compiled.program.source).toContain("T2 M6")
      expect(
        compiled.diagnostics.filter((d) => d.severity === "error")
      ).toEqual([])
    }
  )

  test("probing fits to stock when generated contours need the library", () => {
    const plate = plateOf()
    expect(plateWorkArea(plate)).toMatchObject({
      ok: true,
      covers: "stock",
      area: { min: [10, 20], max: [110, 120] },
    })
  })

  test("thickness, translation, rotation and library diameter change the NC, not the source", () => {
    const plate = plateOf()
    const original = ncOf(plate)
    const changed = {
      ...plate,
      setup: { ...plate.setup, stock: { ...stock, height: 8 } },
    }
    expect(ncOf(changed)).toContain("Z-5.1")
    expect(ncOf(changed)).toContain("G0 Z28")
    expect(ncOf(changed)).not.toBe(original)
    const moved = {
      ...plate,
      setup: { ...plate.setup, stockAnchor: [13, 22, 0] as Point3 },
    }
    const originalXY = original.split("\n")[2]
    const shifted = ncOf(moved).split("\n")[2]
    expect(shifted).not.toBe(originalXY)
    const rotated = { ...plate, setup: { ...plate.setup, stockTurn: 5 } }
    // Independent rotation around the centre of the stock (50,50).
    const a = (5 * Math.PI) / 180
    expect(ncOf(rotated).split("\n")[2]).toBe(
      `G0 X${Number((50 + 11 * Math.cos(a)).toFixed(4))} Y${Number((50 + 11 * Math.sin(a)).toFixed(4))}`
    )
    // The Z1 refuses an executable line longer than 63 bytes.
    for (const line of ncOf(rotated).split("\n"))
      expect(line.length).toBeLessThanOrEqual(63)
    expect(ncOf(plate, [{ ...tool, diameter: 4 }])).not.toBe(original)
    expect(plate.operations[0].source).toEqual(source)
  })

  test("clearance rejects each collision with the actual named fixture, screw, cutout and other contour", () => {
    const plate = plateOf()
    const collision = {
      ...plate,
      setup: {
        ...plate.setup,
        fixtures: [
          ...plate.setup.fixtures,
          clamp("Collision clamp", [71, 70, 5]),
        ],
        stock: { ...stock, cutouts: [{ x: 60, y: 45, width: 3, depth: 10 }] },
      },
      operations: [
        ...plate.operations,
        createOperation(
          "Neighbour",
          { ...source, shape: { kind: "circle", center: [65, 50], radius: 8 } },
          { id: "other", tools: [{ local: 5, plate: 2 }] }
        ),
      ],
    }
    const result = resolve(collision)
    expect(result.ok).toBe(false)
    if (result.ok) throw new Error("Unsafe contour resolved")
    const all = [result.error, ...(result.diagnostics ?? [])]
    expect(all).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          code: "contour-hits-clamp",
          message: expect.stringContaining("Collision clamp"),
        }),
        expect.objectContaining({
          code: "contour-hits-screw",
          message: expect.stringContaining("Collision clamp"),
        }),
        expect.objectContaining({ code: "contour-over-cutout" }),
        expect.objectContaining({
          code: "contour-touches-other-cut",
          message: expect.stringContaining("Neighbour"),
        }),
      ])
    )
    expect(compilePlate(collision, [tool]).program.source).not.toContain("M3 S")
    const floating = { ...plate, setup: { ...plate.setup, fixtures: [] } }
    expect(resolve(floating)).toMatchObject({
      ok: false,
      error: { code: "contour-stock-not-held" },
    })
  })

  test("loose part and missing holder are nonblocking warnings", () => {
    const plate = plateOf()
    const result = resolve(plate)
    expect(result).toMatchObject({
      ok: true,
      diagnostics: [
        expect.objectContaining({
          code: "contour-loose-part",
          severity: "warning",
        }),
      ],
    })
    expect(compilePlate(plate, [tool]).diagnostics).toEqual(
      expect.arrayContaining([...(result.diagnostics ?? [])])
    )
    const near = clamp("Photo clamp", [81, 70, 5])
    const beside = (fixture: typeof near) =>
      resolve({
        ...plate,
        setup: {
          ...plate.setup,
          fixtures: [...plate.setup.fixtures, fixture],
        },
      }).ok
    expect(beside(near)).toBe(true)
    expect(beside({ ...near, fromPhoto: true })).toBe(false)
    const unknown = { ...tool, holder: null }
    expect(resolve(plate, [unknown])).toMatchObject({
      ok: true,
      diagnostics: expect.arrayContaining([
        expect.objectContaining({
          code: "contour-holder-unknown",
          severity: "warning",
        }),
      ]),
    })
  })

  test("refuses missing stock, missing tool, missing diameter and an impossible plan", () => {
    const plate = plateOf()
    expect(
      resolve({ ...plate, setup: { ...plate.setup, stock: null } })
    ).toMatchObject({ ok: false, error: { code: "contour-no-stock" } })
    expect(resolve(plate, [])).toMatchObject({
      ok: false,
      error: { code: "contour-no-tool" },
    })
    expect(resolve(plate, [{ ...tool, diameter: null }])).toMatchObject({
      ok: false,
      error: { code: "contour-no-diameter" },
    })
    expect(
      resolve(
        plateOf({
          ...source,
          keep: "outside",
          shape: { kind: "circle", center: [50, 50], radius: 0.5 },
        })
      )
    ).toMatchObject({ ok: false, error: { code: "contour-plan" } })
  })

  test("existing commands bind, edit and undo the source", () => {
    const plate = plateOf()
    const empty = { ...plate, operations: [], tools: [] }
    const workspace = {
      plates: [empty],
      selectedPlateId: empty.id,
      tools: [tool],
      stocks: [stock],
      defaultToolId: null,
      defaultStockId: null,
      heightMaps: {},
      ruleSettings: {},
      project: {
        name: "Test",
        fileName: "test.stpnc",
        profile: projectProfileOf([empty]),
      },
    }
    const store = new WorkspaceStore(workspace)
    expect(
      store.dispatch({
        type: "operation.add",
        plateId: plate.id,
        operation: createOperation("Circle", source, { id: "cut" }),
        preferredTools: new Map([[source.tool, tool.id]]),
      }).ok
    ).toBe(true)
    const added = store.state.plates[0]
    expect(added.tools).toEqual([{ number: 5, toolId: tool.id }])
    expect(
      store.dispatch({
        type: "operation.source",
        plateId: plate.id,
        operationId: "cut",
        source: { ...source, safeHeight: 30 },
        expectedRevision: 0,
      }).ok
    ).toBe(true)
    expect(ncOf(store.state.plates[0])).toContain("G0 Z30")
    expect(store.undo()).toBe(true)
    expect(store.state.plates[0].operations[0].source).toEqual(source)
    expect(store.undo()).toBe(true)
    expect(store.state.plates[0].operations).toEqual([])
  })

  test("format 15 round trips the contour and old format 14 opens unchanged", () => {
    const plate = plateOf()
    const workspace = {
      plates: [plate],
      selectedPlateId: plate.id,
      tools: [tool],
      stocks: [stock],
      defaultToolId: null,
      defaultStockId: null,
      heightMaps: {},
      ruleSettings: {},
      project: {
        name: "Test",
        fileName: "test.stpnc",
        profile: projectProfileOf([plate]),
      },
    }
    const document = projectDocument(workspace, [])
    expect(PROJECT_SCHEMA_VERSION).toBe(15)
    const decoded = decodeProject(encodeProject(document))
    if (!decoded.ok) throw new Error(decoded.error)
    expect(decoded.value.leftOut).toEqual([])
    expect(decoded.value.document.plates[0].operations[0].source).toEqual(
      source
    )
    expect(ncOf(decoded.value.document.plates[0])).toBe(ncOf(plate))
    const empty = {
      ...document,
      plates: [{ ...plate, operations: [], tools: [] }],
    }
    const old = decodeProject(
      encodeStepNc(
        {
          name: document.name,
          workplans: [{ id: plate.id, name: plate.name, instructions: [] }],
        },
        { ...empty, schemaVersion: 14 }
      )
    )
    if (!old.ok) throw new Error(old.error)
    expect(old.value.leftOut).toEqual([])
    expect(old.value.document).toEqual(ProjectDocumentSchema.parse(empty))
  })

  test("a contour's planned overcut is not too deep a cut, any more is", () => {
    const plate = plateOf()
    const rulesAt = (limit: number) =>
      checkDesignRules(
        plate,
        compilePlate(plate, [tool]),
        { "max-cut-depth": { severity: "warning", limit } },
        [tool]
      ).violations.map(({ rule }) => rule)
    expect(rulesAt(5)).not.toContain("max-cut-depth")
    expect(rulesAt(4.9)).toContain("max-cut-depth")
  })

  test("the operation diagnostics have a French translation", () => {
    const shown = createShownText(createI18n("fr"))
    const plate = plateOf()
    const missing = resolve(plate, [])
    if (missing.ok) throw new Error("Missing tool resolved")
    expect(shown(missing.error.message)).toBe(
      "Circle: Affectez un outil de coupe au contour."
    )
    const collision = {
      ...plate,
      setup: {
        ...plate.setup,
        fixtures: [...plate.setup.fixtures, clamp("Bride A", [71, 70, 5])],
      },
    }
    const result = resolve(collision)
    if (result.ok) throw new Error("Collision resolved")
    expect(shown(result.error.message)).toContain("Bride A")
    expect(shown(result.error.message)).not.toContain("The tool")
  })
})

test("tells when the flutes do not reach through the stock", () => {
  const codes = (shank: number, fluteLength = 3) => {
    const short = {
      ...tool,
      geometry: { ...tool.geometry, fluteLength, shankDiameter: shank },
    }
    const result = resolve(plateOf(), [short])
    return [
      ...(result.diagnostics ?? []),
      ...(result.ok ? [] : [result.error]),
    ].map(({ code }) => code)
  }
  expect(codes(6)).toContain("contour-flutes-too-short")
  expect(codes(2)).toContain("contour-flutes-short")
  expect(codes(6, 12).join()).not.toContain("flutes")
})
