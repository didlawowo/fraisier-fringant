/**
 * A quick check of pieces that were measured before: one outside corner per piece, compared with
 * the readings kept from that measure. Planning deliberately forgets those readings, since a piece
 * may have moved since they were taken.
 */
import type { Point3 } from "../../../primitives"
import { contactsOf } from "./ingest"
import { programFor } from "./program"
import type { MeasureContext } from "./program"
import type { MeasureProgram } from "./sequence"
import { slopeOf } from "./report"
import { shotsOf } from "./shots"
import type { Shot } from "./shots"
import { lineAt, mapWalls, pieceWalls, settle, wallLine } from "./walls"
import type { Piece, Wall } from "./walls"
import type { World } from "./world"

/** The largest difference from a kept reading that still counts as unchanged, mm. */
export const CHECK_THRESHOLD = 0.2

export type CheckUnreachable = {
  readonly plateId: string
  readonly name: string
}

export type CheckPlan = {
  readonly programs: readonly MeasureProgram[]
  readonly unreachable: readonly CheckUnreachable[]
}

export type CheckEdge = {
  readonly wall: Wall
  /** Signed difference from the kept line, or null when that wall was never measured. */
  readonly off: number | null
}

export type CheckPiece = {
  readonly plateId: string
  readonly name: string
  readonly status: "same" | "moved" | "unchecked"
  readonly edges: readonly CheckEdge[]
  /** Signed difference of the touched top, or null when its height was never measured. */
  readonly top: number | null
}

/** The world as a piece only placed has it, without any earlier measurement. */
function placedWorld(world: World): World {
  return {
    ...world,
    pieces: world.pieces.map((piece) => ({
      ...mapWalls(piece, (wall) => ({ ...wall, readings: [] })),
      tops: [],
    })),
  }
}

/** An outside corner of the stock itself, never one of a cut-out's walls. */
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

/**
 * One safe outside-corner program per piece. The programs are made from the placed world, not from
 * the kept readings: their margins must not depend on where the piece was when it was last measured.
 */
export function planCheck(context: MeasureContext, world: World): CheckPlan {
  const placed = placedWorld(world)
  // The corner that leaves the probe the most void beyond the errors is tried first.
  const candidates = shotsOf(placed)
    .filter(isOuterCorner)
    .sort((a, b) => b.room - a.room)
  const programs: MeasureProgram[] = []
  const unreachable: CheckUnreachable[] = []
  for (const piece of world.pieces) {
    let program: MeasureProgram | null = null
    for (const shot of candidates) {
      if (shot.plateId !== piece.plateId) continue
      const plate = programFor(context, placed, [shot])
      if (!plate) continue
      program = { shots: [shot], plate }
      break
    }
    if (program) programs.push(program)
    else unreachable.push({ plateId: piece.plateId, name: piece.name })
  }
  return { programs, unreachable }
}

/** Whether every contact and every kept reading needed for a verdict is finite. */
function finiteInputs(
  kept: World,
  shots: readonly Shot[],
  contacts: readonly (readonly Point3[])[]
): boolean {
  if (contacts.length !== shots.length) return false
  const contactsValid = contacts.every((group, index) => {
    const shot = shots[index]
    return (
      group.length === contactsOf(shot) &&
      group.every((point) => point.every((value) => Number.isFinite(value)))
    )
  })
  if (!contactsValid) return false
  return kept.pieces.every((piece) => {
    const topsValid = piece.tops.every(
      ({ at, z }) =>
        Number.isFinite(z) && at.every((value) => Number.isFinite(value))
    )
    const readingsValid = pieceWalls(piece).every((wall) =>
      wall.readings.every(
        ({ at, across }) => Number.isFinite(at) && Number.isFinite(across)
      )
    )
    return topsValid && readingsValid
  })
}

/**
 * The kept height of a top at a place: on the plane through its touches, or the nearest when they
 * are too few to tell one. A plate resting on a chip is not level, so the average of its heights
 * would call it moved when it is not.
 */
function keptHeight(piece: Piece, [x, y]: Point3): number | null {
  const { tops } = piece
  const far = ({ at }: Piece["tops"][number]) =>
    Math.hypot(at[0] - x, at[1] - y)
  const near = [...tops].sort((a, b) => far(a) - far(b)).at(0)
  if (!near) return null
  const slope = slopeOf(piece)
  if (!slope) return near.z
  const offs = tops.map(({ at, z }) => z - slope.x * at[0] - slope.y * at[1])
  const base = offs.reduce((sum, off) => sum + off, 0) / offs.length
  return base + slope.x * x + slope.y * y
}

/** The second contact of each pair, in the order used by ingest. */
function secondsOf(group: readonly Point3[]): readonly Point3[] {
  return group.filter((_, index) => index % 2 === 1)
}

/** A small numerical allowance makes an exact 0.2 mm difference stay unchanged. */
const exceeds = (off: number) => Math.abs(off) > CHECK_THRESHOLD + 1e-9

/**
 * Compares a quick-check program's contacts with the readings kept before it, for the pieces that
 * program touches. Null means that the contacts do not match the program or hold a value that is
 * not finite, so there is no verdict.
 */
export function compareCheck(
  kept: World,
  program: MeasureProgram,
  contacts: readonly (readonly Point3[])[]
): CheckPiece[] | null {
  const { shots } = program
  if (!finiteInputs(kept, shots, contacts)) return null
  return kept.pieces.flatMap((piece) => {
    const own = shots.flatMap((shot, index) =>
      shot.plateId === piece.plateId ? [{ shot, group: contacts[index] }] : []
    )
    return own.length ? [comparePiece(piece, own)] : []
  })
}

function comparePiece(
  piece: Piece,
  own: readonly { shot: Shot; group: readonly Point3[] }[]
): CheckPiece {
  const { walls, turn } = settle(piece)
  const edges: CheckEdge[] = []
  let top: number | null = null
  for (const { shot, group } of own) {
    // An outside corner touches the top first, then its walls in order.
    const [onTop, ...onWalls] = secondsOf(group)
    const height = keptHeight(piece, onTop)
    top = height === null ? null : onTop[2] - height
    for (const [index, { wall }] of shot.touches.entries()) {
      const known = walls.find(({ id }) => id === wall.id)
      const line = known ? wallLine(known, turn, 0) : null
      const contact = onWalls[index]
      const across = contact[wall.axis === 0 ? 1 : 0]
      const off = line ? contact[wall.axis] - lineAt(line, across) : null
      edges.push({ wall, off })
    }
  }
  const offs = [top, ...edges.map(({ off }) => off)]
  return {
    plateId: piece.plateId,
    name: piece.name,
    status: statusOf(offs),
    edges,
    top,
  }
}

/** Moved as soon as one place is; the same only when every place touched could be compared. */
function statusOf(offs: readonly (number | null)[]): CheckPiece["status"] {
  if (offs.some((off) => off !== null && exceeds(off))) return "moved"
  return offs.includes(null) ? "unchecked" : "same"
}
