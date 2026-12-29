/**
 * The readings a measure had when it stopped, without the world's functions or the tool-sensor
 * height. A resumed measure must touch the tool sensor again before any new contact.
 */
import { z } from "zod"
import { CoordinateSchema, EntityIdSchema, fail, ok } from "../../../primitives"
import type { Result } from "../../../primitives"
import { nextShots } from "./plan"
import { programFor } from "./program"
import type { MeasureContext } from "./program"
import { nextProgram } from "./sequence"
import type { MeasureProgram } from "./sequence"
import { mapWalls, pieceWalls } from "./walls"
import type { Piece } from "./walls"
import type { World } from "./world"

export const CHECKPOINT_VERSION = 1
export const CHECKPOINT_KEY_LIMIT = 100_000
export const CHECKPOINT_PIECE_LIMIT = 64
export const CHECKPOINT_WALL_LIMIT = 256
export const CHECKPOINT_READING_LIMIT = 128
export const CHECKPOINT_TOP_LIMIT = 64

const TimestampSchema = z
  .number()
  .refine((value) => Number.isFinite(value), "Timestamp must be finite.")
  .nonnegative()
  .max(Number.MAX_SAFE_INTEGER)

const ReadingSchema = z.strictObject({
  at: CoordinateSchema,
  across: CoordinateSchema,
})

const WallCheckpointSchema = z.strictObject({
  id: z.string().min(1).max(500),
  readings: z.array(ReadingSchema).max(CHECKPOINT_READING_LIMIT),
})

const TopCheckpointSchema = z.strictObject({
  at: z.tuple([CoordinateSchema, CoordinateSchema]),
  z: CoordinateSchema,
})

const PieceCheckpointSchema = z.strictObject({
  plateId: EntityIdSchema,
  walls: z.array(WallCheckpointSchema).max(CHECKPOINT_WALL_LIMIT),
  tops: z.array(TopCheckpointSchema).max(CHECKPOINT_TOP_LIMIT),
})

/** A JSON-safe snapshot of what probing has found, keyed to one placement of the plates. */
export const CheckpointSchema = z.strictObject({
  version: z.literal(CHECKPOINT_VERSION),
  at: TimestampSchema,
  key: z.string().min(1).max(CHECKPOINT_KEY_LIMIT),
  interrupted: EntityIdSchema.nullable(),
  pieces: z.array(PieceCheckpointSchema).max(CHECKPOINT_PIECE_LIMIT),
})

export type Checkpoint = z.infer<typeof CheckpointSchema>
export type CheckpointPiece = Checkpoint["pieces"][number]

export type ResumeError = {
  readonly code: "invalid" | "key" | "pieces" | "wall" | "interrupted"
}

/** Saves only readings and heights; `World.radiusBelow` is deliberately not serialized. */
export function checkpointOf({
  world,
  key,
  interrupted,
  at,
}: {
  readonly world: World
  readonly key: string
  readonly interrupted: string | null
  readonly at: number
}): Checkpoint {
  return {
    version: CHECKPOINT_VERSION,
    at,
    key,
    interrupted,
    pieces: world.pieces.map((piece) => ({
      plateId: piece.plateId,
      walls: pieceWalls(piece).map((wall) => ({
        id: wall.id,
        readings: wall.readings.map((reading) => ({
          at: reading.at,
          across: reading.across,
        })),
      })),
      tops: piece.tops.map((top) => ({
        at: [top.at[0], top.at[1]] as const,
        z: top.z,
      })),
    })),
  }
}

const refused = (code: ResumeError["code"]) => fail({ code })

/**
 * Restores a checkpoint onto a freshly built world. Every saved piece and wall must still exist;
 * nothing is partially resumed when the placement or its geometry has changed.
 */
export function resumeFrom(
  checkpoint: Checkpoint,
  { world, key }: { readonly world: World; readonly key: string }
): Result<World, ResumeError> {
  const parsed = CheckpointSchema.safeParse(checkpoint)
  if (!parsed.success) return refused("invalid")
  const saved = parsed.data
  if (saved.key !== key) return refused("key")

  const current = new Map<string, Piece>()
  for (const piece of world.pieces) {
    if (current.has(piece.plateId)) return refused("pieces")
    current.set(piece.plateId, piece)
  }
  const savedPieces = new Map<string, CheckpointPiece>()
  for (const piece of saved.pieces) {
    if (savedPieces.has(piece.plateId)) return refused("pieces")
    savedPieces.set(piece.plateId, piece)
  }
  if (
    saved.pieces.length !== world.pieces.length ||
    savedPieces.size !== saved.pieces.length ||
    saved.pieces.some((piece) => !current.has(piece.plateId))
  )
    return refused("pieces")
  if (saved.interrupted !== null && !savedPieces.has(saved.interrupted))
    return refused("interrupted")

  const restored: Piece[] = []
  for (const piece of world.pieces) {
    const savedPiece = savedPieces.get(piece.plateId)
    if (!savedPiece) return refused("pieces")
    const savedWalls = new Map<string, CheckpointPiece["walls"][number]>()
    for (const wall of savedPiece.walls) {
      if (savedWalls.has(wall.id)) return refused("wall")
      savedWalls.set(wall.id, wall)
    }
    const currentWalls = new Set(pieceWalls(piece).map((wall) => wall.id))
    if (currentWalls.size !== pieceWalls(piece).length) return refused("wall")
    if (savedWalls.size !== currentWalls.size) return refused("wall")
    for (const id of savedWalls.keys())
      if (!currentWalls.has(id)) return refused("wall")

    const withReadings = mapWalls(piece, (wall) => ({
      ...wall,
      readings: (savedWalls.get(wall.id)?.readings ?? []).map((reading) => ({
        at: reading.at,
        across: reading.across,
      })),
    }))
    restored.push({
      ...withReadings,
      tops: savedPiece.tops.map((top) => ({
        at: [top.at[0], top.at[1]] as const,
        z: top.z,
      })),
    })
  }

  if (saved.interrupted === null) return ok({ ...world, pieces: restored })
  const index = restored.findIndex(
    (piece) => piece.plateId === saved.interrupted
  )
  if (index < 0) return refused("interrupted")
  const [interrupted] = restored.splice(index, 1)
  return ok({ ...world, pieces: [interrupted, ...restored] })
}

/**
 * The first program after a stop: for the interrupted piece as long as it has something left to
 * learn within reach, otherwise whichever comes next. The pieces' order alone does not decide it:
 * a piece never touched has more to teach than one half measured.
 */
export function resumeProgram(
  context: MeasureContext,
  world: World,
  interrupted: string | null
): MeasureProgram | null {
  const shots = nextShots(
    world,
    (tried) =>
      tried.every(({ plateId }) => plateId === interrupted) &&
      programFor(context, world, tried) !== null
  )
  const plate = shots && programFor(context, world, shots)
  return plate ? { shots, plate } : nextProgram(context, world)
}
