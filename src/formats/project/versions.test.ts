import { expect, test } from "vitest"
import type { FixtureInstance } from "@/domain/fixtures/definitions"
import { createPlate, createPlateSetup } from "@/domain/plate/plate"
import type { Plate } from "@/domain/plate/plate"
import type { Stock } from "@/domain/stock/stock"
import type { ProjectVersion } from "@/domain/workspace/versions"
import {
  PROJECT_SCHEMA_VERSION,
  projectModelIds,
  projectWorkspace,
} from "./document"
import type { ProjectDocument } from "./document"
import { decodeProject, encodeProject } from "./project"
import { withSharedSources } from "./shared-sources"
import { encodeStepNc } from "./step-nc"

const stock: Stock = {
  id: "aluminium",
  name: "Aluminium",
  material: "Metal",
  width: 150,
  depth: 100,
  height: 5,
  color: "#888888",
}

function plate(id: string, name = id): Plate {
  return {
    ...createPlate(
      createPlateSetup({
        stock: null,
        stockSource: "unspecified",
        fixtures: [],
      })
    ),
    id,
    name,
  }
}

function documentWith(
  plates: readonly Plate[] = [plate("plate")],
  versions: readonly ProjectVersion[] = [],
  currentVersionId: string | null = null
): ProjectDocument {
  return {
    schemaVersion: PROJECT_SCHEMA_VERSION,
    name: "Versions project",
    plates,
    selectedPlateId: plates[0]?.id ?? null,
    tools: [],
    stocks: [stock],
    defaultToolId: null,
    defaultStockId: stock.id,
    heightMaps: {},
    ruleSettings: {},
    models: [],
    versions,
    currentVersionId,
  }
}

function version(
  id: string,
  parentId: string | null,
  plates: readonly Plate[],
  createdAt = 1
): ProjectVersion {
  return { id, name: id, createdAt, parentId, plates }
}

function ncOperation(id: string, text: string) {
  return {
    id,
    name: id,
    revision: 0,
    stopBefore: false,
    tools: [],
    source: {
      kind: "file" as const,
      nc: text,
      park: true,
    },
  }
}

test("a project keeps its versions and current version through a round trip", () => {
  const parentPlate = plate("parent-plate", "Parent plate")
  const childPlate = plate("child-plate", "Child plate")
  const document = documentWith(
    [childPlate],
    [
      version("parent", null, [parentPlate]),
      version("child", "parent", [childPlate], 2),
    ],
    "child"
  )

  const result = decodeProject(encodeProject(document))
  expect(result.ok).toBe(true)
  if (!result.ok) throw new Error(result.error)
  expect(result.value.leftOut).toEqual([])
  expect(result.value.document.versions).toEqual(document.versions)
  expect(result.value.document.currentVersionId).toBe(document.currentVersionId)
})

test("shared NC sources are written once and restored in every version", () => {
  const text = "G0 X10 Y20 (shared)"
  const operation = ncOperation("shared-operation", text)
  const currentPlate = {
    ...plate("current"),
    operations: [operation],
  }
  const versionPlates = [
    { ...plate("version-a"), operations: [operation] },
    { ...plate("version-b"), operations: [operation] },
  ]
  const document = documentWith(
    [currentPlate],
    [
      version("a", null, [versionPlates[0]]),
      version("b", "a", [versionPlates[1]]),
    ],
    "b"
  )

  const payload = JSON.stringify(withSharedSources(document))
  expect(payload.split(text)).toHaveLength(2)

  const result = decodeProject(encodeProject(document))
  expect(result.ok).toBe(true)
  if (!result.ok) throw new Error(result.error)
  const restored = result.value.document
  expect(restored.plates[0].operations[0].source).toEqual(operation.source)
  for (const held of restored.versions ?? []) {
    expect(held.plates[0].operations[0].source).toEqual(operation.source)
  }
})

test("a source shared only by versions is written once and restored", () => {
  const text = "G1 X5 Y5 F100 (shared)"
  const operation = ncOperation("version-only", text)
  const document = documentWith(
    [plate("current")],
    [
      version("a", null, [{ ...plate("a"), operations: [operation] }]),
      version("b", "a", [{ ...plate("b"), operations: [operation] }]),
    ],
    "b"
  )

  const payload = JSON.stringify(withSharedSources(document))
  expect(payload.split(text)).toHaveLength(2)

  const result = decodeProject(encodeProject(document))
  expect(result.ok).toBe(true)
  if (!result.ok) throw new Error(result.error)
  for (const held of result.value.document.versions ?? []) {
    expect(held.plates[0].operations[0].source).toEqual(operation.source)
  }
})

test("a saved file does not grow by a source its version shares", () => {
  const text = Array.from({ length: 2000 }, (_, x) => `G1 X${x} Y${x * 7}`)
  const operation = ncOperation("long", text.join("\n"))
  const current = { ...plate("current"), operations: [operation] }
  const alone = encodeProject(documentWith([current])).length
  const versioned = encodeProject(
    documentWith([current], [version("a", null, [current])], "a")
  ).length
  expect(versioned - alone).toBeLessThan(operation.source.nc.length)
})

test("different sources remain different after a round trip", () => {
  const first = ncOperation("first", "G0 X1\nM2\n")
  const second = ncOperation("second", "G0 X2\nM2\n")
  const document = documentWith(
    [{ ...plate("current"), operations: [first] }],
    [
      version("a", null, [{ ...plate("a"), operations: [second] }]),
      version("b", "a", [{ ...plate("b"), operations: [first] }]),
    ],
    "b"
  )

  const result = decodeProject(encodeProject(document))
  expect(result.ok).toBe(true)
  if (!result.ok) throw new Error(result.error)
  const restored = result.value.document
  expect(restored.plates[0].operations[0].source).toEqual(first.source)
  expect(restored.versions?.[0].plates[0].operations[0].source).toEqual(
    second.source
  )
  expect(restored.versions?.[1].plates[0].operations[0].source).toEqual(
    first.source
  )
})

const modelId = "a".repeat(64)

const fixture: FixtureInstance = {
  id: "fixture",
  definition: {
    id: "definition",
    name: "Bracket",
    kind: "clamp",
    color: "#888888",
    defaultEnabled: true,
    defaultPosition: [0, 0, 0],
    defaultRotation: [0, 0, 0],
    model: {
      source: { kind: "library", modelId },
      bounds: { min: [0, 0, 0], max: [10, 10, 10] },
      offset: [0, 0, 0],
    },
  },
  enabled: true,
  position: [0, 0, 0],
  rotation: [0, 0, 0],
}

/** A file of one empty plate, "plate", holding this payload as it is, unlike `encodeProject`, which refuses to write it. */
function fileWith(payload: unknown): string {
  return encodeStepNc(
    {
      name: "Versions project",
      workplans: [{ id: "plate", name: "plate", instructions: [] }],
    },
    payload
  )
}

test("a version pointing to a missing shared source is refused", () => {
  const operation = ncOperation("operation", "G0 X0")
  const held = { ...plate("plate"), operations: [operation] }
  const pointing = (index: number) =>
    decodeProject(
      fileWith({
        ...documentWith(),
        versions: [
          version("held", null, [held]),
          version("a", null, [
            {
              ...held,
              operations: [{ ...operation, source: { kind: "shared", index } }],
            } as unknown as Plate,
          ]),
        ],
        currentVersionId: "a",
      })
    )

  expect(pointing(0)).toMatchObject({ ok: true })
  const missing = pointing(1)
  expect(missing.ok).toBe(false)
  if (missing.ok) return
  expect(missing.error).toContain("operation source the file does not hold")
})

test.each([
  {
    name: "an unknown parent",
    message: "is not in the project",
    versions: [version("a", "missing", [plate("a")])],
    currentVersionId: "a",
  },
  {
    name: "duplicate version ids",
    message: 'Version "a" appears more than once',
    versions: [
      version("a", null, [plate("a1")]),
      version("a", null, [plate("a2")]),
    ],
    currentVersionId: "a",
  },
  {
    name: "a parent cycle",
    message: "its own ancestor",
    versions: [
      version("a", "b", [plate("a")]),
      version("b", "a", [plate("b")]),
    ],
    currentVersionId: "a",
  },
  {
    name: "an unknown current version",
    message: "current version",
    versions: [version("a", null, [plate("a")])],
    currentVersionId: "missing",
  },
])("decoding refuses $name", ({ versions, currentVersionId, message }) => {
  const document = documentWith([plate("plate")], versions, currentVersionId)
  const result = decodeProject(fileWith(document))
  expect(result.ok).toBe(false)
  if (result.ok) return
  expect(result.error).toContain(message)
})

test("decoding refuses more than fifty versions", () => {
  const kept = (count: number) =>
    decodeProject(
      fileWith(
        documentWith(
          [plate("plate")],
          Array.from({ length: count }, (_, index) =>
            version(`v${index}`, null, [plate("plate")], index)
          ),
          "v0"
        )
      )
    )
  expect(kept(50)).toMatchObject({ ok: true })
  expect(kept(51).ok).toBe(false)
})

test("a format 13 document without versions opens as an empty version list", () => {
  const {
    versions: _versions,
    currentVersionId: _currentVersionId,
    ...document
  } = documentWith()
  const old = fileWith({ ...document, schemaVersion: 13 })
  const result = decodeProject(old)
  expect(result.ok).toBe(true)
  if (!result.ok) throw new Error(result.error)
  expect(result.value.leftOut).toEqual([])
  const workspace = projectWorkspace(result.value.document, "old.stpnc")
  expect(workspace.versions).toEqual([])
  expect(workspace.currentVersionId).toBeNull()
})

test("projectModelIds includes a model used only by versions once", () => {
  const modelled: Plate = {
    ...plate("saved"),
    setup: createPlateSetup({
      stock: null,
      stockSource: "unspecified",
      fixtures: [fixture],
    }),
  }
  const versions = [
    version("a", null, [modelled]),
    version("b", "a", [modelled]),
  ]
  expect(projectModelIds([plate("plate")])).toEqual([])
  expect(projectModelIds([plate("plate")], versions)).toEqual([modelId])
})
