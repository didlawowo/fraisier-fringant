/**
 * The walls of the pieces to measure, as the project places them and as probing has found them
 * so far: where each stands, how surely, and so where there is material for sure, or none.
 */
import type { Vec2 } from "../../../geometry/frame"
import type { Rect } from "../../../geometry/rect"
import { wallContact } from "../scan/geometry"

/**
 * How far off the bed's photo may put a wall never touched, mm: 4 mm were seen. At least a
 * millimetre of void is kept beyond it as well (`ROOMS`).
 */
export const PLACED_ERROR = 4.5
/** How far a touched wall may be from its reading, there, mm. */
export const TOUCHED_ERROR = 0.3
/** How much a piece may be turned that nothing has measured yet, as a slope: 2°. */
export const TURN_ERROR = Math.tan((2 * Math.PI) / 180)
/** Two readings of one wall this far apart tell how the piece is turned, mm. */
export const TURN_SPAN = 20

/** Where a ball's centre met a wall, on the bed: along the wall's axis and across it. */
export type Reading = { readonly at: number; readonly across: number }

export const SIDES = ["left", "right", "front", "back"] as const
export type Side = (typeof SIDES)[number]

/** A straight wall of a piece, or of one of its cut-outs. */
export type Wall = {
  readonly id: string
  readonly plateId: string
  /** The cut-out it is a wall of, by its place among the stock's; null for an outer wall. */
  readonly cutout: number | null
  /** Its side, of the piece or of the cut-out. */
  readonly side: Side
  /** The axis it is square to, but for the piece's turn. */
  readonly axis: 0 | 1
  /** Which way out of the material is, along the axis. */
  readonly sign: 1 | -1
  /** Where the project puts it on the bed. */
  readonly placed: number
  readonly readings: readonly Reading[]
}

export type Cutout = Readonly<Partial<Record<Side, Wall>>>

/** A piece: an outline less its cut-outs. A cut-out open on a side has no wall there. */
export type Piece = {
  readonly plateId: string
  readonly name: string
  readonly outer: Readonly<Record<Side, Wall>>
  readonly cutouts: readonly Cutout[]
  /** The bed Z the project rests it on, and its thickness as entered. */
  readonly rest: number
  readonly thickness: number
  /** The heights on the bed its top was touched at. */
  readonly tops: readonly { readonly at: Vec2; readonly z: number }[]
}

const axisOf = (side: Side): 0 | 1 =>
  side === "left" || side === "right" ? 0 : 1
const isLow = (side: Side) => side === "left" || side === "front"

export function wallOf(
  plateId: string,
  cutout: number | null,
  side: Side,
  placed: number
): Wall {
  const outward = isLow(side) ? -1 : 1
  return {
    id: `${plateId}/${cutout ?? "outer"}/${side}`,
    plateId,
    cutout,
    side,
    axis: axisOf(side),
    // The material of a cut-out's wall is beyond it, not between its walls.
    sign: (cutout === null ? outward : -outward) as 1 | -1,
    placed,
    readings: [],
  }
}

export const pieceWalls = (piece: Piece): Wall[] => [
  ...SIDES.map((side) => piece.outer[side]),
  ...piece.cutouts.flatMap((cut) =>
    SIDES.flatMap((side) => (cut[side] ? [cut[side]] : []))
  ),
]

/** The piece with each of its walls as `change` makes it. */
export function mapWalls(piece: Piece, change: (wall: Wall) => Wall): Piece {
  const { left, right, front, back } = piece.outer
  return {
    ...piece,
    outer: {
      left: change(left),
      right: change(right),
      front: change(front),
      back: change(back),
    },
    cutouts: piece.cutouts.map((cut) =>
      Object.fromEntries(
        SIDES.flatMap((side) => (cut[side] ? [[side, change(cut[side])]] : []))
      )
    ),
  }
}

/** How much a wall moves along its axis per millimetre across it, in a piece turned by `turn`. */
const slopeOf = (axis: 0 | 1, turn: number) => (axis === 0 ? -turn : turn)

export type Turn = {
  /** The piece's turn on the bed, as a slope, counterclockwise. */
  readonly slope: number
  /** How far off it may be. */
  readonly error: number
  /** Whether two readings of a wall tell it. */
  readonly measured: boolean
}

const mean = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length

/** One turn for the whole piece, from every wall touched more than once. */
export function turnOf(walls: readonly Wall[]): Turn {
  let moment = 0
  let spread = 0
  let span = 0
  for (const { axis, readings } of walls) {
    if (readings.length < 2) continue
    const across = mean(readings.map((each) => each.across))
    const at = mean(readings.map((each) => each.at))
    for (const each of readings) {
      const arm = each.across - across
      moment += slopeOf(axis, 1) * arm * (each.at - at)
      spread += arm * arm
    }
    const places = readings.map((each) => each.across)
    span = Math.max(span, Math.max(...places) - Math.min(...places))
  }
  if (span < TURN_SPAN) return { slope: 0, error: TURN_ERROR, measured: false }
  return {
    slope: moment / spread,
    error: Math.min(TURN_ERROR, TOUCHED_ERROR / span),
    measured: true,
  }
}

/** A wall's line on the bed: `at` along its axis where `across` is, moving by `slope`. */
export type Line = {
  readonly at: number
  readonly across: number
  readonly slope: number
}

/** The line through a wall's readings with its piece's turn, for a ball of this radius. */
export function wallLine(wall: Wall, turn: Turn, radius: number): Line | null {
  const { axis, sign, readings } = wall
  if (!readings.length) return null
  const slope = slopeOf(axis, turn.slope)
  const other = axis === 0 ? 1 : 0
  const points = readings.map(({ at, across }) => {
    const centre: [number, number, number] = [0, 0, 0]
    centre[axis] = at
    centre[other] = across
    const touched = wallContact(centre, axis, sign, slope, radius)
    return { at: touched[axis], across: touched[other] }
  })
  return {
    at: mean(points.map((point) => point.at)),
    across: mean(points.map((point) => point.across)),
    slope,
  }
}

export const lineAt = (line: Line, across: number) =>
  line.at + line.slope * (across - line.across)

/** What is known of where a piece's walls stand, for a ball of a given radius. */
export type Placing = {
  /** Where a wall stands across at `from` to `to`, at the least and at the most. */
  readonly span: (
    wall: Wall,
    from: number,
    to?: number
  ) => readonly [low: number, high: number]
  /** Whether a box on the bed, grown by `room` mm in X and Y, is in the material for sure. */
  readonly inside: (box: Rect, room: Vec2) => boolean
  /** Whether a box on the bed, grown by `room` mm in X and Y, is clear of the piece for sure. */
  readonly outside: (box: Rect, room: Vec2) => boolean
}

export function placingOf(piece: Piece, radius: number): Placing {
  const walls = pieceWalls(piece)
  const turn = turnOf(walls)
  const known = new Map(
    walls.map((wall) => {
      const line = wallLine(wall, turn, radius)
      const places = wall.readings.map((each) => each.across)
      return [wall.id, { line, places }]
    })
  )
  const span: Placing["span"] = (wall, from, to = from) => {
    const { line = null, places = [] } = known.get(wall.id) ?? {}
    if (!line) return [wall.placed - PLACED_ERROR, wall.placed + PLACED_ERROR]
    const ends = [from, to].map((across) => {
      const away = Math.min(...places.map((place) => Math.abs(across - place)))
      return {
        at: lineAt(line, across),
        error: TOUCHED_ERROR + away * turn.error,
      }
    })
    return [
      Math.min(...ends.map(({ at, error }) => at - error)),
      Math.max(...ends.map(({ at, error }) => at + error)),
    ]
  }
  /** How far a box is on the material's side of a wall (positive) or beyond it, at the least. */
  const within = (wall: Wall, box: Rect, room: number) => {
    const { axis, sign } = wall
    const across = axis === 0 ? 1 : 0
    const [low, high] = span(wall, box.min[across], box.max[across])
    return sign > 0 ? low - box.max[axis] - room : box.min[axis] - room - high
  }
  const beyond = (wall: Wall, box: Rect, room: number) => {
    const { axis, sign } = wall
    const across = axis === 0 ? 1 : 0
    const [low, high] = span(wall, box.min[across], box.max[across])
    return sign > 0 ? box.min[axis] - room - high : low - box.max[axis] - room
  }
  const outer = SIDES.map((side) => piece.outer[side])
  const cuts = piece.cutouts.map((cut) =>
    SIDES.flatMap((side) => (cut[side] ? [cut[side]] : []))
  )
  return {
    span,
    inside: (box, room) =>
      outer.every((wall) => within(wall, box, room[wall.axis]) >= 0) &&
      // Clear of a cut-out on the material's side of one of its walls. Where it is open, there
      // is none, and the outline has the last word.
      cuts.every((cut) =>
        cut.some((wall) => within(wall, box, room[wall.axis]) >= 0)
      ),
    outside: (box, room) =>
      outer.some((wall) => beyond(wall, box, room[wall.axis]) >= 0) ||
      cuts.some(
        (cut) =>
          cut.length > 0 &&
          cut.every((wall) => beyond(wall, box, room[wall.axis]) >= 0)
      ),
  }
}
