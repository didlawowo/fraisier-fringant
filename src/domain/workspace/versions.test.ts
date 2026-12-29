import { describe, expect, test } from "vitest"
import { createPlate, createPlateSetup } from "../plate/plate"
import type { Plate } from "../plate/plate"
import { projectProfileOf } from "./project-profile"
import { applyCommand } from "./workspace"
import type { WorkspaceCommand, WorkspaceState } from "./workspace"
import { PROJECT_VERSION_LIMIT, versionsOf } from "./versions"
import type { ProjectVersion } from "./versions"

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

function workspace(plates: readonly Plate[] = [plate("a")]): WorkspaceState {
  return {
    plates,
    selectedPlateId: plates[0]?.id ?? null,
    tools: [],
    stocks: [],
    defaultToolId: null,
    defaultStockId: null,
    project: {
      name: "Versions",
      fileName: "versions.stpnc",
      profile: projectProfileOf(plates),
    },
    heightMaps: {},
    ruleSettings: {},
  }
}

function dispatch(
  state: WorkspaceState,
  command: WorkspaceCommand
): WorkspaceState {
  const result = applyCommand(state, command)
  if (!result.ok) throw new Error(result.error)
  return result.value
}

function keep(
  state: WorkspaceState,
  id: string,
  parentId?: string | null,
  name = id
): WorkspaceState {
  return dispatch(state, {
    type: "version.keep",
    id,
    parentId,
    name,
    createdAt: 1,
  })
}

describe("project versions", () => {
  test("a workspace without saved versions has an empty version collection", () => {
    const initial = workspace()
    expect(versionsOf(initial)).toEqual([])
    expect(initial.currentVersionId).toBeUndefined()
  })

  test("keeping copies the plates without changing the current work", () => {
    const initial = workspace()
    const kept = keep(initial, "v1", null, "First")
    expect(kept.plates).toBe(initial.plates)
    expect(kept.currentVersionId).toBe("v1")
    expect(kept.versions).toHaveLength(1)
    expect(kept.versions?.[0]).toMatchObject({
      id: "v1",
      name: "First",
      parentId: null,
      createdAt: 1,
      plates: initial.plates,
    })
  })

  test("returning restores a version and keeps divergent work as a branch", () => {
    const initial = workspace()
    const kept = keep(initial, "v1", null)
    const edited = dispatch(kept, {
      type: "plate.rename",
      plateId: "a",
      name: "Divergent",
    })
    const returned = dispatch(edited, {
      type: "version.return",
      versionId: "v1",
    })
    expect(returned.plates).toEqual(initial.plates)
    expect(returned.currentVersionId).toBe("v1")
    expect(returned.versions).toHaveLength(2)
    const saved = returned.versions?.find((version) => version.id !== "v1")
    expect(saved?.parentId).toBe("v1")
    expect(saved?.plates[0].name).toBe("Divergent")
    expect(returned.tools).toBe(edited.tools)
    expect(returned.heightMaps).toBe(edited.heightMaps)
    expect(returned.project.profile).toBe(edited.project.profile)
  })

  test("returning without divergent work does not add a version", () => {
    const kept = keep(workspace(), "v1", null)
    const returned = dispatch(kept, { type: "version.return", versionId: "v1" })
    expect(returned.versions).toHaveLength(1)
  })

  test("returning keeps work that only the device's settings would hide", () => {
    const kept = { ...keep(workspace(), "v1", null), currentVersionId: null }
    const [first] = kept.plates
    const edited = [{ ...first, setup: { ...first.setup, deviceId: "other" } }]
    const back = dispatch(
      { ...kept, plates: edited },
      { type: "version.return", versionId: "v1" }
    )
    expect(versionsOf(back).at(-1)?.plates).toEqual(edited)
  })

  test("renaming and deleting preserve branches and reattach children", () => {
    let state = keep(workspace(), "root", null)
    state = keep(state, "child", "root")
    state = keep(state, "grandchild", "child")
    state = dispatch(state, {
      type: "version.rename",
      versionId: "child",
      name: "Renamed",
    })
    expect(
      state.versions?.find((version) => version.id === "child")?.name
    ).toBe("Renamed")
    state = dispatch(state, { type: "version.remove", versionId: "child" })
    expect(
      state.versions?.find((version) => version.id === "grandchild")?.parentId
    ).toBe("root")
    expect(state.versions?.some((version) => version.id === "child")).toBe(
      false
    )
  })

  test("unknown parents, duplicate ids and the version limit are refused", () => {
    const initial = workspace()
    expect(
      applyCommand(initial, {
        type: "version.keep",
        id: "bad",
        parentId: "missing",
      })
    ).toMatchObject({ ok: false })
    const kept = keep(initial, "same", null)
    expect(
      applyCommand(kept, { type: "version.keep", id: "same", parentId: null })
    ).toMatchObject({ ok: false })
    const versions: ProjectVersion[] = Array.from(
      { length: PROJECT_VERSION_LIMIT },
      (_, index) => ({
        id: `v${index}`,
        name: `v${index}`,
        createdAt: index,
        parentId: null,
        plates: initial.plates,
      })
    )
    const full = { ...initial, versions, currentVersionId: null }
    expect(
      applyCommand(full, {
        type: "version.keep",
        id: "overflow",
        parentId: null,
      })
    ).toMatchObject({ ok: false })
  })

  test("unknown versions and empty names are refused", () => {
    const initial = keep(workspace(), "v1", null)
    expect(
      applyCommand(initial, { type: "version.return", versionId: "missing" })
    ).toMatchObject({ ok: false })
    expect(
      applyCommand(initial, {
        type: "version.rename",
        versionId: "v1",
        name: " ",
      })
    ).toMatchObject({ ok: false })
  })
})
