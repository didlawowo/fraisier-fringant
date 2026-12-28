import { describe, expect, test } from "vitest"
import { kitForPlate } from "../../../fixtures/catalog"
import { createPlate, createPlateSetup } from "../../../plate/plate"
import type { Plate } from "../../../plate/plate"
import type { Stock } from "../../../stock/stock"
import { createTool } from "../../../tools/tool"
import type { Tool } from "../../../tools/tool"
import { forecast, nextProgram } from "./sequence"
import type { MeasureContext } from "./program"
import { worldOf } from "./world"
import type { World } from "./world"
import {
  CHECKPOINT_PIECE_LIMIT,
  CHECKPOINT_READING_LIMIT,
  CHECKPOINT_TOP_LIMIT,
  CHECKPOINT_VERSION,
  CheckpointSchema,
  checkpointOf,
  resumeFrom,
  resumeProgram,
} from "./checkpoint"
import type { Checkpoint, ResumeError } from "./checkpoint"
import { pieceWalls } from "./walls"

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

const steps = [...forecast(context, sceneWorld())]
const key = "checkpoint-test"

function stepAt(index: number): (typeof steps)[number] {
  const step = steps.at(index)
  if (!step) throw new Error(`Missing forecast step ${index}`)
  return step
}

function lastStep(): (typeof steps)[number] {
  return stepAt(steps.length - 1)
}

function savedCheckpoint(
  world: World,
  interrupted: string | null = null
): Checkpoint {
  return checkpointOf({ world, key, interrupted, at: 0 })
}

function comparablePieces(world: World) {
  return world.pieces
    .map((piece) => ({
      plateId: piece.plateId,
      walls: pieceWalls(piece)
        .map((wall) => ({
          id: wall.id,
          readings: wall.readings.map((reading) => ({
            at: reading.at,
            across: reading.across,
          })),
        }))
        .sort((left, right) => left.id.localeCompare(right.id)),
      tops: piece.tops.map((top) => ({
        at: [top.at[0], top.at[1]] as const,
        z: top.z,
      })),
    }))
    .sort((left, right) => left.plateId.localeCompare(right.plateId))
}

function resumedWorld(checkpoint: Checkpoint, resumeKey = key): World {
  const result = resumeFrom(checkpoint, { world: sceneWorld(), key: resumeKey })
  if (!result.ok) throw new Error(JSON.stringify(result.error))
  return result.value
}

function expectResumeError(
  checkpoint: Checkpoint,
  code: ResumeError["code"],
  resumeKey = key
): void {
  const result = resumeFrom(checkpoint, { world: sceneWorld(), key: resumeKey })
  expect(result.ok).toBe(false)
  if (result.ok) throw new Error("The checkpoint was unexpectedly resumed")
  expect(result.error.code).toBe(code)
}

function firstPiece(checkpoint: Checkpoint): Checkpoint["pieces"][number] {
  const piece = checkpoint.pieces.at(0)
  if (!piece) throw new Error("The checkpoint has no piece")
  return piece
}

function firstWall(
  checkpoint: Checkpoint
): Checkpoint["pieces"][number]["walls"][number] {
  const wall = firstPiece(checkpoint).walls.at(0)
  if (!wall) throw new Error("The checkpoint has no wall")
  return wall
}

function firstReading(checkpoint: Checkpoint): {
  at: number
  across: number
} {
  const reading = firstWall(checkpoint).readings.at(0)
  if (!reading) throw new Error("The checkpoint has no reading")
  return reading
}

function firstTop(
  checkpoint: Checkpoint
): Checkpoint["pieces"][number]["tops"][number] {
  const top = firstPiece(checkpoint).tops.at(0)
  if (!top) throw new Error("The checkpoint has no top")
  return top
}

describe("checkpoint resume", () => {
  test("restores readings and tops after a JSON round trip at every forecast step", () => {
    for (const step of steps) {
      const saved = savedCheckpoint(step.world)
      const wire: unknown = JSON.parse(JSON.stringify(saved))
      const parsed = CheckpointSchema.parse(wire)
      const restored = resumedWorld(parsed)

      expect(comparablePieces(restored)).toEqual(comparablePieces(step.world))
    }
  })

  test("refuses a different key with the key code", () => {
    const saved = savedCheckpoint(stepAt(0).world)
    expectResumeError(saved, "key", "another-key")
  })

  test("refuses a missing piece with the pieces code", () => {
    const saved = savedCheckpoint(stepAt(0).world)
    expectResumeError({ ...saved, pieces: saved.pieces.slice(1) }, "pieces")
  })

  test("refuses an extra piece with the pieces code", () => {
    const saved = savedCheckpoint(stepAt(0).world)
    const piece = firstPiece(saved)
    expectResumeError(
      {
        ...saved,
        pieces: [...saved.pieces, { ...piece, plateId: "extra-piece" }],
      },
      "pieces"
    )
  })

  test("refuses a duplicate piece with the pieces code", () => {
    const saved = savedCheckpoint(stepAt(0).world)
    const piece = firstPiece(saved)
    expectResumeError({ ...saved, pieces: [...saved.pieces, piece] }, "pieces")
  })

  test("refuses a saved wall that does not exist with the wall code", () => {
    const saved = savedCheckpoint(stepAt(0).world)
    const piece = firstPiece(saved)
    const wall = firstWall(saved)
    expectResumeError(
      {
        ...saved,
        pieces: saved.pieces.map((candidate) =>
          candidate.plateId === piece.plateId
            ? {
                ...candidate,
                walls: candidate.walls.map((candidateWall) =>
                  candidateWall.id === wall.id
                    ? { ...candidateWall, id: "missing/wall" }
                    : candidateWall
                ),
              }
            : candidate
        ),
      },
      "wall"
    )
  })

  test("refuses a world wall missing from the checkpoint with the wall code", () => {
    const saved = savedCheckpoint(stepAt(0).world)
    const piece = firstPiece(saved)
    expectResumeError(
      {
        ...saved,
        pieces: saved.pieces.map((candidate) =>
          candidate.plateId === piece.plateId
            ? { ...candidate, walls: candidate.walls.slice(1) }
            : candidate
        ),
      },
      "wall"
    )
  })

  test("refuses an unknown interrupted piece with the interrupted code", () => {
    const saved = savedCheckpoint(stepAt(0).world)
    expectResumeError({ ...saved, interrupted: "unknown-piece" }, "interrupted")
  })

  test("refuses an unknown version with the invalid code", () => {
    const saved = savedCheckpoint(stepAt(0).world)
    const unknownVersion = {
      ...saved,
      version: CHECKPOINT_VERSION + 1,
    } as unknown as Checkpoint
    expectResumeError(unknownVersion, "invalid")
  })

  test("refuses unreadable data with the invalid code", () => {
    const unreadable = null as unknown as Checkpoint
    expectResumeError(unreadable, "invalid")
  })
})

describe("checkpoint ordering", () => {
  test("puts the interrupted piece first and preserves the other pieces order", () => {
    const original = sceneWorld()
    const saved = savedCheckpoint(original, "second")
    const restored = resumedWorld(saved)

    expect(original.pieces.map((piece) => piece.plateId)).toEqual([
      "first",
      "second",
    ])
    expect(restored.pieces.map((piece) => piece.plateId)).toEqual([
      "second",
      "first",
    ])
  })

  test("keeps the world order when the interrupted piece is null", () => {
    const original = sceneWorld()
    const restored = resumedWorld(savedCheckpoint(original))
    expect(restored.pieces.map((piece) => piece.plateId)).toEqual(
      original.pieces.map((piece) => piece.plateId)
    )
  })
})

describe("checkpoint programs", () => {
  test("resumes the interrupted piece before the normal next program", () => {
    const world = stepAt(0).world
    const resumed = resumeProgram(context, world, "first")
    expect(resumed).not.toBeNull()
    if (!resumed) throw new Error("The resumed program is null")
    expect(resumed.shots.length).toBeGreaterThan(0)
    expect(resumed.shots.every((shot) => shot.plateId === "first")).toBe(true)

    const normal = nextProgram(context, world)
    expect(normal).not.toBeNull()
    if (!normal) throw new Error("The next program is null")
    expect(normal.shots[0]?.plateId).toBe("second")
  })

  test("returns a program when the interrupted piece is fully measured", () => {
    const resumed = resumeProgram(context, stepAt(3).world, "second")
    expect(resumed).not.toBeNull()
  })

  test("returns no program after the last forecast step", () => {
    const world = lastStep().world
    expect(resumeProgram(context, world, null)).toBeNull()
    expect(resumeProgram(context, world, "first")).toBeNull()
    expect(nextProgram(context, world)).toBeNull()
  })
})

describe("checkpoint serialization", () => {
  test("contains only checkpoint keys and no tool sensor height", () => {
    const saved = savedCheckpoint(lastStep().world)
    expect(Object.keys(saved).sort()).toEqual([
      "at",
      "interrupted",
      "key",
      "pieces",
      "version",
    ])
    expect(saved).not.toHaveProperty("radiusBelow")
    for (const piece of saved.pieces) {
      expect(Object.keys(piece).sort()).toEqual(["plateId", "tops", "walls"])
    }
    expect(() => CheckpointSchema.parse(saved)).not.toThrow()
  })
})

describe("checkpoint schema limits", () => {
  test("refuses NaN and infinite readings", () => {
    const saved = savedCheckpoint(lastStep().world)
    const piece = firstPiece(saved)
    const wall = firstWall(saved)
    const reading = firstReading(saved)

    for (const value of [
      Number.NaN,
      Number.POSITIVE_INFINITY,
      Number.NEGATIVE_INFINITY,
    ]) {
      const invalid = {
        ...saved,
        pieces: saved.pieces.map((candidate) =>
          candidate.plateId === piece.plateId
            ? {
                ...candidate,
                walls: candidate.walls.map((candidateWall) =>
                  candidateWall.id === wall.id
                    ? {
                        ...candidateWall,
                        readings: [{ ...reading, at: value }],
                      }
                    : candidateWall
                ),
              }
            : candidate
        ),
      }
      expect(CheckpointSchema.safeParse(invalid).success).toBe(false)
    }
  })

  test("refuses an unknown key", () => {
    const saved = savedCheckpoint(lastStep().world)
    const invalid = { ...saved, unknown: true }
    expect(CheckpointSchema.safeParse(invalid).success).toBe(false)
  })

  test("refuses too many readings", () => {
    const saved = savedCheckpoint(lastStep().world)
    const piece = firstPiece(saved)
    const wall = firstWall(saved)
    const reading = firstReading(saved)
    const invalid = {
      ...saved,
      pieces: saved.pieces.map((candidate) =>
        candidate.plateId === piece.plateId
          ? {
              ...candidate,
              walls: candidate.walls.map((candidateWall) =>
                candidateWall.id === wall.id
                  ? {
                      ...candidateWall,
                      readings: Array.from(
                        { length: CHECKPOINT_READING_LIMIT + 1 },
                        () => reading
                      ),
                    }
                  : candidateWall
              ),
            }
          : candidate
      ),
    }
    expect(CheckpointSchema.safeParse(invalid).success).toBe(false)
  })

  test("refuses too many tops", () => {
    const saved = savedCheckpoint(lastStep().world)
    const piece = firstPiece(saved)
    const top = firstTop(saved)
    const invalid = {
      ...saved,
      pieces: saved.pieces.map((candidate) =>
        candidate.plateId === piece.plateId
          ? {
              ...candidate,
              tops: Array.from({ length: CHECKPOINT_TOP_LIMIT + 1 }, () => top),
            }
          : candidate
      ),
    }
    expect(CheckpointSchema.safeParse(invalid).success).toBe(false)
  })

  test("refuses too many pieces", () => {
    const saved = savedCheckpoint(lastStep().world)
    const piece = firstPiece(saved)
    const invalid = {
      ...saved,
      pieces: Array.from({ length: CHECKPOINT_PIECE_LIMIT + 1 }, () => piece),
    }
    expect(CheckpointSchema.safeParse(invalid).success).toBe(false)
  })
})
