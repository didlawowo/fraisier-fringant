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
/** How far from the project's a piece's turn may be that nothing has measured yet, as a slope: 2°. */
export const TURN_ERROR = Math.tan((2 * Math.PI) / 180)
/**
 * How far a burr may stand out of an edge, mm: 2 mm were seen. Until readings confirm where a wall
 * is, its material may start that much further in than where it was touched.
 */
export const BURR = 2.5
/** How far along a wall a burr is taken to reach, on either side of where it was touched, mm. */
const BURR_REACH = 15
/**
 * How far a cut-out's inner corner may be rounded by the tool that cut it, mm: 9 mm were seen. The
 * project draws it square, with void where there is material.
 */
export const CORNER_RADIUS = 12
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
  /** How the project turns it about its middle, as a slope, counterclockwise. */
  readonly turned: number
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
  /** Whether another reading agrees with them: two alone may be a burr's and an edge's. */
  readonly confirmed: boolean
}

/** A reading out of line with the others: a burr on the edge, or a nick in it. */
export type Burr = {
  readonly wall: Wall
  readonly reading: Reading
  /** How far out of the material it is from the wall's line, mm; negative for a nick. */
  readonly off: number
}

/** The walls less their readings out of line, those, and how the piece is turned. */
export type Settled = {
  readonly walls: readonly Wall[]
  readonly burrs: readonly Burr[]
  readonly turn: Turn
}

/** The readings of a straight sawn or milled wall are within this of one line, mm. */
const ROUGHNESS = 0.4
/** Readings nearer than this along a wall say the same thing, mm. */
const DISTINCT = 10

const mean = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length

/** How many times readings at these places along a wall tell its turn, `span` apart at least. */
export function turnsTold(
  places: readonly number[],
  span: number = TURN_SPAN
): number {
  const sorted = [...places].sort((a, b) => a - b)
  if (!sorted.length || sorted[sorted.length - 1] - sorted[0] < span) return 0
  let count = 0
  let last = sorted[0]
  for (const place of sorted) {
    if (place - last < DISTINCT) continue
    count += 1
    last = place
  }
  return count
}

/** How far out of the material a reading is, were the piece turned by `slope`. */
const outward = ({ axis, sign }: Wall, slope: number, reading: Reading) =>
  sign * (reading.at - slopeOf(axis, slope) * reading.across)

/**
 * The readings of a wall that agree on where it is, were the piece turned by `slope`. Of as many
 * that agree in two places, the innermost: a burr adds to an edge.
 */
function agreeing(wall: Wall, slope: number) {
  const sorted = wall.readings
    .map((reading) => ({ reading, out: outward(wall, slope, reading) }))
    .sort((a, b) => a.out - b.out)
  let best: typeof sorted = []
  for (const first of sorted) {
    const near = sorted.filter(
      ({ out }) => out >= first.out && out <= first.out + ROUGHNESS
    )
    if (near.length > best.length) best = near
  }
  const line = best.length ? mean(best.map(({ out }) => out)) : 0
  return {
    kept: best.map(({ reading }) => reading),
    line,
    squares: best.reduce((sum, { out }) => sum + (out - line) ** 2, 0),
  }
}

/**
 * Where the project has a wall: `placed` is where it is in the piece square to the bed, which is
 * then turned about its middle.
 */
export function placedLine({ outer, turned }: Piece, wall: Wall): Line {
  const middle: Vec2 = [
    (outer.left.placed + outer.right.placed) / 2,
    (outer.front.placed + outer.back.placed) / 2,
  ]
  const { axis, placed } = wall
  return {
    at: middle[axis] + (placed - middle[axis]) * Math.hypot(1, turned),
    across: middle[axis === 0 ? 1 : 0],
    slope: slopeOf(axis, turned),
  }
}

/** The turn the most readings of a piece agree on, and which do not. */
export function settle(piece: Piece): Settled {
  const walls = pieceWalls(piece)
  const { turned } = piece
  const slopes = walls.flatMap(({ axis, readings }) =>
    readings.flatMap((a, index) =>
      readings.slice(index + 1).flatMap((b) => {
        const across = b.across - a.across
        if (Math.abs(across) < TURN_SPAN) return []
        const slope = slopeOf(axis, 1) * ((b.at - a.at) / across)
        return Math.abs(slope - turned) <= TURN_ERROR ? [slope] : []
      })
    )
  )
  let best = { slope: turned, count: -1, squares: 0 }
  for (const slope of [...slopes, turned]) {
    const each = walls.map((wall) => agreeing(wall, slope))
    const count = each.reduce((sum, { kept }) => sum + kept.length, 0)
    const squares = each.reduce((sum, one) => sum + one.squares, 0)
    if (count > best.count || (count === best.count && squares < best.squares))
      best = { slope, count, squares }
  }
  const sound = walls.map((wall): Wall => ({
    ...wall,
    readings: agreeing(wall, best.slope).kept,
  }))
  const turn = turnOf(sound, turned)
  const burrs = walls.flatMap((wall, index) => {
    const { readings } = sound[index]
    const line = mean(readings.map((one) => outward(wall, turn.slope, one)))
    return wall.readings
      .filter((reading) => !readings.includes(reading))
      .map((reading) => ({
        wall,
        reading,
        off: outward(wall, turn.slope, reading) - line,
      }))
  })
  return { walls: sound, burrs, turn }
}

/** One turn for the whole piece, from every wall touched more than once, or the project's. */
function turnOf(walls: readonly Wall[], turned: number): Turn {
  let moment = 0
  let spread = 0
  let span = 0
  let told = 0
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
    told += turnsTold(places)
  }
  if (span < TURN_SPAN)
    return {
      slope: turned,
      error: TURN_ERROR,
      measured: false,
      confirmed: false,
    }
  const slope = moment / spread
  const confirmed = told > 1
  return {
    slope,
    error: confirmed
      ? Math.min(TURN_ERROR, TOUCHED_ERROR / span)
      : TURN_ERROR + Math.abs(slope - turned),
    measured: true,
    confirmed,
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
  /** Where the project has a wall across there. */
  readonly placed: (wall: Wall, across: number) => number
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
  const { walls, burrs, turn } = settle(piece)
  const placed: Placing["placed"] = (wall, across) =>
    lineAt(placedLine(piece, wall), across)
  const known = new Map(
    walls.map((wall) => {
      const line = wallLine(wall, turn, radius)
      const places = wall.readings.map((each) => each.across)
      return [wall.id, { line, places }]
    })
  )
  const span: Placing["span"] = (wall, from, to = from) => {
    const { line = null, places = [] } = known.get(wall.id) ?? {}
    if (!line) {
      const ends = [placed(wall, from), placed(wall, to)]
      return [
        Math.min(...ends) - PLACED_ERROR,
        Math.max(...ends) + PLACED_ERROR,
      ]
    }
    const ends = [from, to].map((across) => {
      const away = Math.min(...places.map((place) => Math.abs(across - place)))
      return {
        at: lineAt(line, across),
        error: TOUCHED_ERROR + away * turn.error,
      }
    })
    const low = Math.min(...ends.map(({ at, error }) => at - error))
    const high = Math.max(...ends.map(({ at, error }) => at + error))
    const inward = turn.confirmed && places.length > 1 ? 0 : BURR
    const [first, last] = [Math.min(from, to), Math.max(from, to)]
    const outs = burrs
      .filter(
        ({ wall: { id }, reading: { across } }) =>
          id === wall.id &&
          across >= first - BURR_REACH &&
          across <= last + BURR_REACH
      )
      .map(({ reading }) => reading.at)
    return wall.sign > 0
      ? [low - inward, Math.max(high, ...outs)]
      : [Math.min(low, ...outs), high + inward]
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
  /** Whether a box in a cut-out is clear of its corners, however rounded they are. */
  const offCorners = (cut: readonly Wall[], box: Rect, room: Vec2) =>
    cut
      .filter((wall) => wall.axis === 0)
      .every((side) =>
        cut
          .filter((wall) => wall.axis === 1)
          .every((end) => {
            const short = [side, end].map((wall) =>
              Math.max(0, CORNER_RADIUS - beyond(wall, box, room[wall.axis]))
            )
            return (
              short.includes(0) ||
              Math.hypot(short[0], short[1]) <= CORNER_RADIUS
            )
          })
      )
  const outer = SIDES.map((side) => piece.outer[side])
  const cuts = piece.cutouts.map((cut) =>
    SIDES.flatMap((side) => (cut[side] ? [cut[side]] : []))
  )
  return {
    placed,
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
          cut.every((wall) => beyond(wall, box, room[wall.axis]) >= 0) &&
          offCorners(cut, box, room)
      ),
  }
}
