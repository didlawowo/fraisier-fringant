import { kitForPlate } from "../../../fixtures/catalog"
import { createPlate, createPlateSetup } from "../../../plate/plate"
import type { Plate } from "../../../plate/plate"
import type { Stock } from "../../../stock/stock"
import { createTool } from "../../../tools/tool"
import type { Tool } from "../../../tools/tool"
import type { Point3 } from "../../../primitives"
import { forecast } from "./sequence"
import type { MeasureContext } from "./program"
import type { MeasureProgram } from "./sequence"
import { worldOf } from "./world"
import type { World } from "./world"
import { compareCheck, planCheck } from "./quick-check"
import type { CheckPlan } from "./quick-check"
import { shotsOf, topOf } from "./shots"
import type { Shot } from "./shots"
import { lineAt, mapWalls, settle, wallLine } from "./walls"
import type { Piece, Wall } from "./walls"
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

const forecastSteps = [...forecast(context, sceneWorld())]
const measuredWorld = forecastSteps.at(-1)?.world
if (!measuredWorld)
  throw new Error("The forecast did not produce a measured world")

function pieceOf(world: World, plateId: string): Piece {
  const piece = world.pieces.find((candidate) => candidate.plateId === plateId)
  if (!piece) throw new Error(`Unknown piece: ${plateId}`)
  return piece
}

function programOf(plan: CheckPlan, plateId: string): MeasureProgram {
  const program = plan.programs.find((candidate) =>
    candidate.shots.some((shot) => shot.plateId === plateId)
  )
  if (!program) throw new Error(`No quick-check program for ${plateId}`)
  return program
}

function isOuterCorner(shot: Shot): boolean {
  return (
    shot.routine === "outside-corner" &&
    shot.touches.length === 2 &&
    shot.touches.every(
      ({ wall }) => wall.cutout === null && wall.plateId === shot.plateId
    ) &&
    new Set(shot.touches.map(({ wall }) => wall.axis)).size === 2
  )
}

type ContactOffsets = {
  readonly top?: number
  readonly edges?: readonly number[]
}

/**
 * The exact contacts of a shot: each one comes twice, and the second of a pair counts. They
 * lie on the kept edges, even when the piece is turned.
 */
function contactsOfShot(
  shot: Shot,
  kept: World,
  offsets: ContactOffsets = {}
): Point3[] {
  const piece = pieceOf(kept, shot.plateId)
  const { walls, turn } = settle(piece)
  const topZ = topOf(piece).z + (offsets.top ?? 0)
  const top: Point3 = [shot.start[0], shot.start[1], topZ]
  const contacts: Point3[] = [top, top]
  shot.touches.forEach((touch, index) => {
    const known = walls.find((wall) => wall.id === touch.wall.id)
    const line = known ? wallLine(known, turn, 0) : null
    const at = line
      ? lineAt(line, touch.across)
      : touch.wall.placed + touch.wall.sign
    const offset = offsets.edges?.[index] ?? 0
    const point: Point3 =
      touch.wall.axis === 0
        ? [at + offset, touch.across, topZ]
        : [touch.across, at + offset, topZ]
    contacts.push(point, point)
  })
  return contacts
}

function contactsForProgram(
  program: MeasureProgram,
  kept: World,
  offsets: ContactOffsets = {}
): Point3[][] {
  return program.shots.map((shot) => contactsOfShot(shot, kept, offsets))
}

function verdictFor(
  kept: World,
  program: MeasureProgram,
  contacts: Point3[][],
  plateId: string
) {
  const verdicts = compareCheck(kept, program, contacts)
  if (!verdicts) throw new Error("The quick check returned no verdict")
  const verdict = verdicts.find((piece) => piece.plateId === plateId)
  if (!verdict) throw new Error(`No verdict for ${plateId}`)
  return verdict
}

function withPiece(
  world: World,
  plateId: string,
  change: (piece: Piece) => Piece
): World {
  return {
    ...world,
    pieces: world.pieces.map((piece) =>
      piece.plateId === plateId ? change(piece) : piece
    ),
  }
}

function acrossMiddle(piece: Piece, wall: Wall): number {
  if (wall.axis === 0) {
    return (piece.outer.front.placed + piece.outer.back.placed) / 2
  }
  return (piece.outer.left.placed + piece.outer.right.placed) / 2
}

/** Readings on one turned line, far enough apart for the turn to be measured. */
function turnedPiece(piece: Piece, slope: number): Piece {
  return mapWalls(piece, (wall) => {
    const middle = acrossMiddle(piece, wall)
    const firstAcross = middle - 30
    const secondAcross = middle + 30
    const lineSlope = wall.axis === 0 ? -slope : slope
    const base = wall.placed + wall.sign
    const readingAt = (across: number) => base + lineSlope * (across - middle)
    return {
      ...wall,
      readings: [
        { at: readingAt(firstAcross), across: firstAcross },
        { at: readingAt(secondAcross), across: secondAcross },
      ],
    }
  })
}

describe("quick-check planning", () => {
  test("plans one outside-corner shot per piece and never uses a cut-out wall", () => {
    const plan = planCheck(context, sceneWorld())
    expect(plan.programs).toHaveLength(plates.length)
    expect(plan.unreachable).toEqual([])
    expect(
      plan.programs.flatMap((program) =>
        program.shots.map((shot) => shot.plateId)
      )
    ).toEqual(plates.map((plate) => plate.id))
    for (const program of plan.programs) {
      expect(program.shots).toHaveLength(1)
      const [shot] = program.shots
      expect(isOuterCorner(shot)).toBe(true)
    }
  })

  test("keeps exactly the same shots with a virgin or a fully measured world", () => {
    const virgin = planCheck(context, sceneWorld())
    const measured = planCheck(context, measuredWorld)
    expect(measured.programs.map((program) => program.shots)).toEqual(
      virgin.programs.map((program) => program.shots)
    )
  })

  test("chooses the outside corner with the most room for each piece", () => {
    const world = sceneWorld()
    const plan = planCheck(context, world)
    const corners = shotsOf(world).filter(isOuterCorner)
    for (const program of plan.programs) {
      const [shot] = program.shots
      const rooms = corners
        .filter((candidate) => candidate.plateId === shot.plateId)
        .map((candidate) => candidate.room)
      expect(rooms.length).toBeGreaterThan(0)
      expect(shot.room).toBe(Math.max(...rooms))
    }
  })
})

describe("quick-check comparison", () => {
  const plan = planCheck(context, sceneWorld())

  test("reports identical contacts as same with zero differences", () => {
    for (const plate of plates) {
      const program = programOf(plan, plate.id)
      const verdict = verdictFor(
        measuredWorld,
        program,
        contactsForProgram(program, measuredWorld),
        plate.id
      )
      expect(verdict.status).toBe("same")
      expect(verdict.top).toBeCloseTo(0)
      for (const edge of verdict.edges) expect(edge.off).toBeCloseTo(0)
    }
  })

  test("reports a moved edge beyond the threshold and same at the threshold", () => {
    const program = programOf(plan, "first")
    const moved = verdictFor(
      measuredWorld,
      program,
      contactsForProgram(program, measuredWorld, { edges: [0.21] }),
      "first"
    )
    expect(moved.status).toBe("moved")
    const same = verdictFor(
      measuredWorld,
      program,
      contactsForProgram(program, measuredWorld, { edges: [0.2] }),
      "first"
    )
    expect(same.status).toBe("same")
    const negative = verdictFor(
      measuredWorld,
      program,
      contactsForProgram(program, measuredWorld, { edges: [0, -0.21] }),
      "first"
    )
    expect(negative.status).toBe("moved")
  })

  test("applies the threshold to the top in both directions", () => {
    const program = programOf(plan, "first")
    const moved = verdictFor(
      measuredWorld,
      program,
      contactsForProgram(program, measuredWorld, { top: 0.21 }),
      "first"
    )
    expect(moved.status).toBe("moved")
    const same = verdictFor(
      measuredWorld,
      program,
      contactsForProgram(program, measuredWorld, { top: 0.2 }),
      "first"
    )
    expect(same.status).toBe("same")
    const negative = verdictFor(
      measuredWorld,
      program,
      contactsForProgram(program, measuredWorld, { top: -0.21 }),
      "first"
    )
    expect(negative.status).toBe("moved")
  })

  test("compares a contact on the turned measured line far from its readings", () => {
    const first = pieceOf(measuredWorld, "first")
    const rotated = withPiece(measuredWorld, "first", (piece) =>
      turnedPiece(piece, 0.01)
    )
    const program = programOf(plan, "first")
    const shot = program.shots[0]
    const contacts = contactsOfShot(shot, rotated)
    const touch = shot.touches[0]
    // On the turned edge, 100 mm further along than planned: the edge drifts by 1 % of that.
    const { wall } = touch
    const across = touch.across + 100
    const drift = 0.01 * (across - acrossMiddle(first, wall))
    const at = wall.placed + wall.sign + (wall.axis === 0 ? -drift : drift)
    const z = contacts[0][2]
    const point: Point3 = wall.axis === 0 ? [at, across, z] : [across, at, z]
    contacts.splice(2, 2, point, point)
    const verdict = verdictFor(rotated, program, [contacts], "first")
    expect(verdict.status).toBe("same")
    const edge = verdict.edges.find(
      (candidate) => candidate.wall.id === touch.wall.id
    )
    expect(edge?.off).toBeCloseTo(0)
  })

  test("compares the top to the measured inclined plane rather than its average", () => {
    const first = pieceOf(measuredWorld, "first")
    const left = first.outer.left.placed
    const right = first.outer.right.placed
    const front = first.outer.front.placed
    const back = first.outer.back.placed
    const base = topOf(first).z
    const corners: readonly (readonly [number, number])[] = [
      [left, front],
      [right, front],
      [left, back],
      [right, back],
    ]
    const tops = corners.map(([x], index) => ({
      at: [x, index < 2 ? front : back] as const,
      z: index % 2 === 0 ? base : base + 0.5,
    }))
    const inclined = withPiece(measuredWorld, "first", (piece) => ({
      ...piece,
      tops,
    }))
    const program = programOf(plan, "first")
    const contacts = contactsForProgram(program, inclined)
    const [x, y] = corners[1]
    const z = tops[1].z
    const touched: Point3 = [x, y, z]
    contacts[0].splice(0, 2, touched, touched)
    const average = tops.reduce((sum, top) => sum + top.z, 0) / tops.length
    expect(Math.abs(z - average)).toBeGreaterThan(0.2)
    const verdict = verdictFor(inclined, program, contacts, "first")
    expect(verdict.status).toBe("same")
    expect(verdict.top).toBeCloseTo(0)
  })

  test("leaves a piece unchecked when any required reading is missing", () => {
    const program = programOf(plan, "first")
    const contacts = contactsForProgram(program, measuredWorld)
    const noReadings = withPiece(measuredWorld, "first", (piece) => ({
      ...mapWalls(piece, (wall) => ({ ...wall, readings: [] })),
      tops: [],
    }))
    const unchecked = compareCheck(noReadings, program, contacts)
    expect(unchecked?.find((piece) => piece.plateId === "first")?.status).toBe(
      "unchecked"
    )
    const noTop = withPiece(measuredWorld, "first", (piece) => ({
      ...piece,
      tops: [],
    }))
    expect(
      compareCheck(noTop, program, contacts)?.find(
        (piece) => piece.plateId === "first"
      )?.status
    ).toBe("unchecked")
    const noWall = withPiece(measuredWorld, "first", (piece) => ({
      ...piece,
      outer: {
        ...piece.outer,
        left: { ...piece.outer.left, readings: [] },
      },
    }))
    expect(
      compareCheck(noWall, program, contacts)?.find(
        (piece) => piece.plateId === "first"
      )?.status
    ).toBe("unchecked")
  })

  test("reports moved when a missing edge coincides with a moved edge", () => {
    const program = programOf(plan, "first")
    const shot = program.shots[0]
    const missingIndex = shot.touches.findIndex(
      (touch) => touch.wall.side === "left"
    )
    const movedIndex = shot.touches.findIndex(
      (touch) => touch.wall.side !== "left"
    )
    if (missingIndex < 0 || movedIndex < 0) {
      throw new Error("The corner does not have the expected walls")
    }
    const noWall = withPiece(measuredWorld, "first", (piece) => ({
      ...piece,
      outer: {
        ...piece.outer,
        [shot.touches[missingIndex].wall.side]: {
          ...piece.outer[shot.touches[missingIndex].wall.side],
          readings: [],
        },
      },
    }))
    const contacts = contactsForProgram(program, measuredWorld, {
      edges: movedIndex === 0 ? [0.21, 0] : [0, 0.21],
    })
    const verdict = compareCheck(noWall, program, contacts)?.find(
      (piece) => piece.plateId === "first"
    )
    expect(verdict?.status).toBe("moved")
  })

  test("returns null for mismatched or non-finite contacts", () => {
    const program = programOf(plan, "first")
    const contacts = contactsForProgram(program, measuredWorld)
    expect(compareCheck(measuredWorld, program, [])).toBeNull()
    expect(
      compareCheck(measuredWorld, program, [contacts[0].slice(0, -1)])
    ).toBeNull()
    const nanContacts = contactsForProgram(program, measuredWorld)
    const point = nanContacts[0][0]
    nanContacts[0][0] = [Number.NaN, point[1], point[2]]
    expect(compareCheck(measuredWorld, program, nanContacts)).toBeNull()
    const infiniteContacts = contactsForProgram(program, measuredWorld)
    const infinitePoint = infiniteContacts[0][0]
    infiniteContacts[0][0] = [
      Number.POSITIVE_INFINITY,
      infinitePoint[1],
      infinitePoint[2],
    ]
    expect(compareCheck(measuredWorld, program, infiniteContacts)).toBeNull()
  })

  test("returns a verdict only for the piece touched by the program", () => {
    const program = programOf(plan, "first")
    const verdicts = compareCheck(
      measuredWorld,
      program,
      contactsForProgram(program, measuredWorld)
    )
    expect(verdicts?.map((piece) => piece.plateId)).toEqual(["first"])
  })
})

describe("quick-check unreachable pieces", () => {
  test("marks a piece too thin to reach as unreachable without a program", () => {
    const thin = withPiece(sceneWorld(), "first", (piece) => ({
      ...piece,
      thickness: 1,
    }))
    const plan = planCheck(context, thin)
    expect(plan.unreachable).toContainEqual({ plateId: "first", name: "first" })
    expect(
      plan.programs.some((program) =>
        program.shots.some((shot) => shot.plateId === "first")
      )
    ).toBe(false)
  })
})
