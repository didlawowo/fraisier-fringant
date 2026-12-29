import { expect, test } from "vitest"
import { createPlate, createPlateSetup } from "@/domain/plate/plate"
import type { StoredAnchorSetup } from "@/domain/anchors/stored-anchors"
import type { Plate } from "@/domain/plate/plate"
import { createDefaultStockLibrary } from "@/domain/stock/catalog"
import { projectProfileOf } from "@/domain/workspace/project-profile"
import { versionsOf } from "@/domain/workspace/versions"
import type {
  WorkspaceCommand,
  WorkspaceState,
} from "@/domain/workspace/workspace"
import type { HeightMap } from "@/machine/contract"
import { newProject } from "./defaults"
import { WorkspaceStore } from "./store"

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

function storeWith(state: WorkspaceState): WorkspaceStore {
  return new WorkspaceStore(state)
}

function keep(
  store: WorkspaceStore,
  id: string,
  parentId: string | null = null
): void {
  const result = store.dispatch({
    type: "version.keep",
    id,
    parentId,
    name: id,
    createdAt: 1,
  })
  if (!result.ok) throw new Error(result.error)
}

function dispatched(store: WorkspaceStore, command: WorkspaceCommand): void {
  const result = store.dispatch(command)
  if (!result.ok) throw new Error(result.error)
}

function returnTo(store: WorkspaceStore, versionId: string): void {
  const result = store.dispatch({ type: "version.return", versionId })
  if (!result.ok) throw new Error(result.error)
}

test("undo restores a renamed plate and removes the automatically kept version", () => {
  const store = storeWith(workspace())
  keep(store, "saved")
  const renamed = store.dispatch({
    type: "plate.rename",
    plateId: "a",
    name: "Renamed",
  })
  if (!renamed.ok) throw new Error(renamed.error)
  returnTo(store, "saved")
  expect(store.state.versions).toHaveLength(2)

  expect(store.undo()).toBe(true)
  expect(store.state.plates[0].name).toBe("Renamed")
  expect(store.state.versions).toHaveLength(1)
  expect(store.redo()).toBe(true)
  expect(store.state.plates[0].name).toBe("a")
  expect(store.state.versions).toHaveLength(2)
})

const heightMap: HeightMap = {
  columns: 1,
  rows: 1,
  heights: [[0.1]],
  xCoordinates: null,
  yCoordinates: null,
  raw: "",
  receivedAt: 1,
  deviceId: "z1",
}

/** The anchors of `deviceId`, its first at machine X `x`. */
function anchorsAt(deviceId: string, x: number): StoredAnchorSetup {
  return {
    version: 2,
    deviceId,
    source: "firmware-config",
    fetchedAt: 1,
    bedOffset: [0, 0],
    anchors: [{ id: "anchor1", name: "Anchor 1", machinePosition: [x, -200] }],
  }
}

test("returning a version keeps libraries and height maps unchanged", () => {
  const store = storeWith(workspace())
  keep(store, "saved")
  const stocks = createDefaultStockLibrary()
  dispatched(store, { type: "library.stocks", stocks })
  dispatched(store, { type: "heightMap.store", map: heightMap })
  dispatched(store, { type: "plate.rename", plateId: "a", name: "Edited" })
  const before = store.state
  expect(before.stocks).toHaveLength(stocks.length)
  returnTo(store, "saved")
  expect(store.state.plates[0].name).toBe("a")
  expect(store.state.tools).toBe(before.tools)
  expect(store.state.stocks).toBe(before.stocks)
  expect(store.state.heightMaps).toBe(before.heightMaps)
})

test("returning to a version kept on another device keeps the project's", () => {
  const onDevice = (deviceId: string): Plate => {
    const base = plate("a")
    return {
      ...base,
      setup: { ...base.setup, deviceId, anchors: anchorsAt(deviceId, -100) },
    }
  }
  const store = storeWith({
    ...workspace([onDevice("present")]),
    versions: [
      {
        id: "saved",
        name: "saved",
        createdAt: 1,
        parentId: null,
        plates: [onDevice("former")],
      },
    ],
    currentVersionId: "saved",
  })
  const { profile } = store.state.project
  returnTo(store, "saved")
  expect(store.state.project.profile).toBe(profile)
  expect(store.state.plates[0].setup.deviceId).toBe("present")
  expect(store.state.plates[0].setup.anchors?.deviceId).toBe("present")
})

test("returning after the anchors changed uses the present ones and keeps no version", () => {
  const base = plate("a")
  const initial = workspace([
    {
      ...base,
      setup: {
        ...base.setup,
        deviceId: "z1",
        anchors: anchorsAt("z1", -100),
      },
    },
  ])
  const store = storeWith(initial)
  keep(store, "saved")
  const anchors = anchorsAt("z1", -90)
  dispatched(store, {
    type: "anchors.sync",
    deviceId: "z1",
    anchors,
    bedSetups: {},
  })
  returnTo(store, "saved")
  expect(store.state.plates[0].setup.anchors).toEqual(anchors)
  expect(store.state.versions).toHaveLength(1)
})

test("keeping after a return creates a branch and preserves other versions", () => {
  const store = storeWith(workspace())
  keep(store, "root")
  const edited = store.dispatch({
    type: "plate.rename",
    plateId: "a",
    name: "Divergent",
  })
  if (!edited.ok) throw new Error(edited.error)
  returnTo(store, "root")
  keep(store, "branch", "root")
  const versions = store.state.versions ?? []
  expect(versions).toHaveLength(3)
  expect(versions.find((version) => version.id === "branch")?.parentId).toBe(
    "root"
  )
  expect(versions.some((version) => version.id === "root")).toBe(true)
})

test("removing the current version updates the pointer but not the plates", () => {
  const store = storeWith(workspace())
  keep(store, "root")
  keep(store, "child", "root")
  const plates = store.state.plates
  const removed = store.dispatch({ type: "version.remove", versionId: "child" })
  if (!removed.ok) throw new Error(removed.error)
  expect(store.state.currentVersionId).toBe("root")
  expect(store.state.plates).toBe(plates)

  const unrelated = storeWith(workspace())
  keep(unrelated, "other")
  keep(unrelated, "root", null)
  const rootPlates = unrelated.state.plates
  dispatched(unrelated, { type: "version.remove", versionId: "root" })
  expect(unrelated.state.versions).toHaveLength(1)
  expect(unrelated.state.currentVersionId).toBeNull()
  expect(unrelated.state.plates).toBe(rootPlates)
})

test("the version limit and divergent return are refused without data loss", () => {
  const initial = workspace()
  const versions = Array.from({ length: 50 }, (_, index) => ({
    id: `v${index}`,
    name: `v${index}`,
    createdAt: index,
    parentId: null,
    plates: initial.plates,
  }))
  const store = storeWith({ ...initial, versions, currentVersionId: "v0" })
  const before = store.state
  const kept = store.dispatch({
    type: "version.keep",
    id: "overflow",
    parentId: null,
  })
  expect(kept.ok).toBe(false)
  expect(store.state).toBe(before)

  const edited = store.dispatch({
    type: "plate.rename",
    plateId: "a",
    name: "Divergent",
  })
  if (!edited.ok) throw new Error(edited.error)
  const beforeReturn = store.state
  const returned = store.dispatch({ type: "version.return", versionId: "v0" })
  expect(returned.ok).toBe(false)
  expect(store.state).toBe(beforeReturn)
})

test("a new project has no versions", () => {
  const store = storeWith(
    newProject({
      tools: [],
      stocks: [],
      defaultToolId: null,
      defaultStockId: null,
    })
  )
  expect(versionsOf(store.state)).toEqual([])
  expect(store.state.currentVersionId).toBeUndefined()
})
