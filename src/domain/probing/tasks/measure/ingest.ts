/** What a program's contacts teach about the pieces, or what in them was not expected. */
import type { Vec2 } from "../../../geometry/frame"
import type { Point3 } from "../../../primitives"
import { estimateOf } from "./estimate"
import { topOf } from "./shots"
import type { Shot } from "./shots"
import { mapWalls, pieceWalls } from "./walls"
import type { Piece } from "./walls"
import type { World } from "./world"

/** How far past its errors a contact may still be, mm: a burr stands out of an edge. */
const SLACK = 3
/** How far off the project's a top never touched may be, and one touched elsewhere, mm. */
const TOP_SLACK = { placed: 2, touched: 1 }

/** What stops a measure: nothing runs after it. */
export type Anomaly =
  | {
      readonly code: "count"
      readonly expected: number
      readonly found: number
    }
  | {
      readonly code: "wall" | "top"
      readonly piece: string
      /** How far the contact is from where it was expected, mm. */
      readonly off: number
      readonly at: Vec2
    }
  | { readonly code: "crooked"; readonly piece: string; readonly off: number }

/** How many contacts a routine reports: two for the top it touches first and for each wall. */
export const contactsOf = (shot: Shot) =>
  2 * (shot.touches.length + (shot.routine === "pocket-center" ? 0 : 1))

/** How far a value is out of a range, mm. */
const outOf = (value: number, [low, high]: readonly [number, number]) =>
  Math.max(low - value, value - high, 0)

/**
 * The pieces with what a program found, its routines' contacts in order, each on the bed: X and Y
 * of the ball's centre, and the height its tip touched. The second contact of each pair counts.
 */
export function ingest(
  world: World,
  shots: readonly Shot[],
  contacts: readonly (readonly Point3[])[]
):
  | { readonly ok: true; readonly world: World }
  | { readonly ok: false; readonly anomaly: Anomaly } {
  const failed = (anomaly: Anomaly) => ({ ok: false as const, anomaly })
  if (contacts.length !== shots.length)
    return failed({
      code: "count",
      expected: shots.length,
      found: contacts.length,
    })
  const pieces = new Map(world.pieces.map((piece) => [piece.plateId, piece]))
  for (const [index, shot] of shots.entries()) {
    const found = contacts[index]
    if (found.length !== contactsOf(shot))
      return failed({
        code: "count",
        expected: contactsOf(shot),
        found: found.length,
      })
    const seconds = found.filter((_, each) => each % 2 === 1)
    const own = pieces.get(shot.plateId)
    if (own && shot.routine !== "pocket-center") {
      const [x, y, z] = seconds.shift()!
      const { z: expected } = topOf(own)
      const slack = own.tops.length ? TOP_SLACK.touched : TOP_SLACK.placed
      const off = Math.abs(z - expected) - slack
      if (off > 0)
        return failed({
          code: "top",
          piece: own.name,
          off: Math.abs(z - expected),
          at: [x, y],
        })
      pieces.set(own.plateId, {
        ...own,
        tops: [...own.tops, { at: [x, y], z }],
      })
    }
    for (const [each, touch] of shot.touches.entries()) {
      const { wall, expected } = touch
      const contact = seconds[each]
      const piece = pieces.get(wall.plateId)
      if (!piece) continue
      const off = outOf(contact[wall.axis], expected)
      if (off > SLACK)
        return failed({
          code: "wall",
          piece: piece.name,
          off,
          at: [contact[0], contact[1]],
        })
      const reading = {
        at: contact[wall.axis],
        across: contact[wall.axis === 0 ? 1 : 0],
      }
      pieces.set(
        wall.plateId,
        mapWalls(piece, (one) =>
          one.id === wall.id
            ? { ...one, readings: [...one.readings, reading] }
            : one
        )
      )
    }
  }
  const after = world.pieces.map(
    (piece): Piece => pieces.get(piece.plateId) ?? piece
  )
  for (const piece of after) {
    const { burrs } = estimateOf(piece, world.ball)
    const readings = pieceWalls(piece).flatMap((wall) => wall.readings)
    // A burr is an exception: with more, the piece is not the one the project describes.
    if (2 * burrs.length > readings.length)
      return failed({
        code: "crooked",
        piece: piece.name,
        off: Math.max(...burrs.map(({ off }) => Math.abs(off))),
      })
  }
  return { ok: true, world: { ...world, pieces: after } }
}
