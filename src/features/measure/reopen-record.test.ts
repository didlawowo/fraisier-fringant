import { describe, expect, test } from "vitest"
import { kitForPlate } from "@/domain/fixtures/catalog"
import { createPlate, createPlateSetup } from "@/domain/plate/plate"
import type { Plate } from "@/domain/plate/plate"
import type { Stock } from "@/domain/stock/stock"
import { createTool } from "@/domain/tools/tool"
import type { Tool } from "@/domain/tools/tool"
import {
  checkpointOf,
  resumeFrom,
} from "@/domain/probing/tasks/measure/checkpoint"
import { worldOf } from "@/domain/probing/tasks/measure/world"
import type { World } from "@/domain/probing/tasks/measure/world"
import type { CheckPiece } from "@/domain/probing/tasks/measure/quick-check"
import type { MeasureContext } from "@/domain/probing/tasks/measure/program"
import { projectProfileOf } from "@/domain/workspace/project-profile"
import type { WorkspaceState } from "@/domain/workspace/workspace"
import { projectDocument, projectWorkspace } from "@/formats/project/document"
import { decodeProject, encodeProject } from "@/formats/project/project"
import { keepRecord, recordOf } from "@/formats/project/measure-record"
import type { MeasureRecord } from "@/formats/project/measure-record"
import {
  hasUnsavedChanges,
  markProjectSaved,
} from "@/app/workspace/project-session"
import type { JobView } from "@/features/job/job-view"
import {
  changeMeasure,
  closeMeasure,
  measureStore,
  openMeasure,
} from "./measure-store"
import type { Measure } from "./measure-store"
import { probeWasSeen } from "./probe-check"
import { placementKey, recordAfter, reopen } from "./reopen"
import { nextMove } from "./next-move"
import type { Situation } from "./next-move"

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
const key = placementKey(plates)
const checkpoint = checkpointOf({
  world,
  key,
  at: 1,
  interrupted: null,
})
const record: MeasureRecord = { checkpoint, ball: world.ball }
const plan = { programs: [], unreachable: [] }
const same: CheckPiece = {
  plateId: "first",
  name: "first",
  status: "same",
  top: -0.125,
  edges: [],
}
const checkFollowUp = {
  kind: "check",
  kept: world,
  plan,
  results: [same],
} as const

const baseMeasure: Measure = {
  status: "planned",
  id: "measure",
  key,
  context,
  start: fresh,
  world: fresh,
  forecast: { programs: [], world: fresh },
  next: null,
  sent: false,
  done: [],
  read: [],
  atSensor: null,
  connection: null,
  stop: null,
  interrupted: null,
  startedAt: null,
  endedAt: null,
  applied: false,
}

function measureOf(patch: Partial<Measure>): Measure {
  return { ...baseMeasure, ...patch }
}

function projectState(): WorkspaceState {
  return {
    plates,
    selectedPlateId: plates[0].id,
    tools: [probe],
    stocks: plates.map((plate) => plate.setup.stock!),
    defaultToolId: null,
    defaultStockId: null,
    heightMaps: {},
    ruleSettings: {},
    project: {
      name: "Test",
      fileName: "test.stpnc",
      profile: projectProfileOf(plates),
    },
  }
}

// The next move reads only these fields of the job.
const endedView = {
  kind: "ended",
  session: { measure: baseMeasure.id },
  job: { id: "job" },
  outcome: "finished",
} as unknown as JobView

function situation(patch: Partial<Situation> = {}): Situation {
  return {
    view: endedView,
    connected: true,
    alarm: false,
    same: true,
    ready: true,
    blocker: null,
    held: null,
    called: null,
    ...patch,
  }
}

describe("measure records after reopening", () => {
  test("recordAfter only saves a finished quick check", () => {
    const stopped = measureOf({
      status: "stopped",
      endedAt: 5,
      followUp: checkFollowUp,
    })
    expect(recordAfter(stopped, key)).toBeNull()

    const finished = measureOf({
      status: "finished",
      endedAt: 5,
      followUp: checkFollowUp,
    })
    expect(recordAfter(finished, key)).not.toBeNull()
  })

  test("recordAfter keeps the target and the other known heights", () => {
    const targeted = measureOf({
      status: "stopped",
      endedAt: 5,
      interrupted: "second",
      followUp: { kind: "target", target: "second", kept: world },
    })
    const saved = recordAfter(targeted, key)
    if (!saved) throw new Error("Missing measure record")
    expect(saved.target).toBe("second")

    const restored = resumeFrom(saved.checkpoint, { world: fresh, key })
    if (!restored.ok) throw new Error("Checkpoint cannot be restored")
    expect(restored.value.pieces[0].plateId).toBe("second")
    const first = restored.value.pieces.find(
      (piece) => piece.plateId === "first"
    )
    expect(first?.tops).toEqual([{ at: [30, 40], z: 5 }])

    const uninterrupted = recordAfter(
      measureOf({ ...targeted, interrupted: null }),
      key
    )
    if (!uninterrupted) throw new Error("Missing measure record")
    expect(uninterrupted).not.toHaveProperty("target")
  })

  test("closing an alarm's result does not skip looking at the probe", () => {
    measureStore.setState(() => measureOf({ status: "running" }))
    const stop = { code: "job", message: "ALARM: Probe fail" } as const
    changeMeasure("measure", (now) => ({ ...now, status: "stopped", stop }))
    closeMeasure()
    openMeasure()
    expect(measureStore.state).toBeNull()
    probeWasSeen()
    openMeasure()
    expect(measureStore.state?.status).toBe("opening")
    closeMeasure()
  })

  test("nextMove ends a quick check when connection or plates change", () => {
    const measure = measureOf({
      status: "running",
      sent: true,
      followUp: checkFollowUp,
    })
    expect(
      nextMove(
        measure,
        situation({
          connected: false,
          view: endedView,
        })
      )
    ).toEqual({ kind: "end", stop: { code: "connection" } })

    expect(
      nextMove(
        measure,
        situation({
          connected: true,
          same: false,
          view: endedView,
        })
      )
    ).toEqual({ kind: "end", stop: { code: "changed" } })
  })

  test("an alarm between two programs ends the measure before the next one", () => {
    const measure = measureOf({ status: "running", sent: false })
    expect(
      nextMove(measure, situation({ blocker: "locked", alarm: true }))
    ).toEqual({ kind: "end", stop: { code: "job", message: "locked" } })
    expect(nextMove(measure, situation()).kind).toBe("send")
  })

  test("reopen refuses a record with a different ball", () => {
    expect(
      reopen({ ...record, ball: record.ball + 0.5 }, context, fresh, false)
    ).toEqual({ kind: "changed" })
  })

  test("the measure record survives the project format round trip", () => {
    const state = projectState()
    const profile = state.project.profile
    keepRecord(profile, record)
    const document = projectDocument(state, [])
    expect(document.measure).toEqual(record)

    const decoded = decodeProject(encodeProject(document))
    if (!decoded.ok) throw new Error(decoded.error)
    const opened = projectWorkspace(decoded.value.document, "x.stpnc")
    expect(recordOf(opened.project.profile)).toEqual(record)
  })

  test("keeping a measure record marks the project as unsaved", () => {
    const state = projectState()
    markProjectSaved(state)
    expect(hasUnsavedChanges(state)).toBe(false)

    keepRecord(state.project.profile, record)
    expect(hasUnsavedChanges(state)).toBe(true)
  })
})
