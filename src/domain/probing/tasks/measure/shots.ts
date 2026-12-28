/**
 * The routines that can touch the pieces' walls from where they are known to stand: an outside
 * corner, both faces of a piece along an axis (boss), or the two walls either side of a gap
 * (pocket). Each keeps clear of everything whatever the errors allow, or is not proposed.
 */
import type { Vec2 } from "../../../geometry/frame"
import type { Rect } from "../../../geometry/rect"
import { steps } from "../scan/clearest"
import type { Probe3dCorner } from "../origin/params"
import { ROOMS, clearOfObstacles } from "./world"
import type { Dispute, World } from "./world"
import { PLACED_ERROR, pieceWalls, placingOf } from "./walls"
import type { Piece, Placing, Wall } from "./walls"

/** The distances a routine takes, mm. */
const DISTANCES = { min: 2, max: 100 }
/** Material behind a wall a touch relies on, mm. */
const BACKING = 2
/** How far apart the starts tried are, mm. */
const GRID = 2
/** The farthest a gap's walls are looked for from inside it, mm. */
const GAP_LIMIT = 90
/** A piece thinner than this has no side to touch above what it rests on, mm. */
export const LEAST_THICKNESS = 2.2
/** How far a height never touched may be from the project's, and one touched, mm. */
const TOP_ERROR = { placed: 1, touched: 0.3 }

/** How near an outer corner a piece with an unknown cut-out is still taken as whole, mm. */
const WHOLE_CORNER = 30
/** How far beyond where two pieces are on each other neither is relied on, mm. */
const DISPUTE_ROOM = 2 * PLACED_ERROR + ROOMS[2]

/** A wall a routine touches, and where its ball's centre may meet it. */
export type Touch = {
  readonly wall: Wall
  readonly across: number
  readonly expected: readonly [low: number, high: number]
}

export type Shot = {
  /** The plate whose program runs it, and whose top it touches (or relies on). */
  readonly plateId: string
  readonly start: Vec2
  /** The least void kept beyond the errors, mm. */
  readonly room: number
  /** In the order the routine makes them, after the top. */
  readonly touches: readonly Touch[]
  readonly distance: Vec2
  /** How far under the top the tip goes, mm. */
  readonly depth: number
} & (
  | { readonly routine: "outside-corner"; readonly corner: Probe3dCorner }
  | {
      readonly routine: "boss-center" | "pocket-center"
      readonly axes: "x" | "y"
    }
)

/** The voids tried beside a wall: a cut-out's edge is rougher than a stock's, scallops included. */
const roomsBeside = ({ cutout }: Wall) =>
  cutout === null ? ROOMS : ROOMS.slice(0, 1)

type Leg = { touch: Touch; distance: number; room: number }
type Reached = { one: Known; wall: Wall; inner: number; room: number }
type Known = { piece: Piece; placing: Placing }

const rectAlong = (axis: 0 | 1, a: number, b: number, across: number): Rect => {
  const [low, high] = [Math.min(a, b), Math.max(a, b)]
  return axis === 0
    ? { min: [low, across], max: [high, across] }
    : { min: [across, low], max: [across, high] }
}
const roomAlong = (axis: 0 | 1, along: number, across: number): Vec2 =>
  axis === 0 ? [along, across] : [across, along]
const grown = (across: number, by: number) =>
  [across - by, across + by] as const

export const topOf = (piece: Piece) => {
  if (!piece.tops.length)
    return { z: piece.rest + piece.thickness, error: TOP_ERROR.placed }
  const heights = piece.tops.map((top) => top.z)
  return {
    z: heights.reduce((sum, z) => sum + z, 0) / heights.length,
    error: TOP_ERROR.touched,
  }
}

/** How far under its top a piece's sides are touched, mm. */
export const depthOf = (piece: Piece) => (piece.thickness >= 3 ? 2 : 1.5)

export function shotsOf(world: World): Shot[] {
  const known = world.pieces.map((piece): Known => ({
    piece,
    placing: placingOf(piece, world.ball),
  }))
  return known
    .filter(({ piece }) => piece.thickness >= LEAST_THICKNESS)
    .flatMap((each) => [
      ...topShots(world, known, each),
      ...gapShots(world, known, each),
    ])
}

/** Whether the probe's axis can go there. */
const inArea = ({ area }: World, [x, y]: Vec2) =>
  x >= area.min[0] && y >= area.min[1] && x <= area.max[0] && y <= area.max[1]

const disputesFor = ({ disputes }: World, { plateId }: Piece) =>
  disputes.filter(({ plates }) => plates.includes(plateId))

/**
 * Whether a corner of a piece with a cut-out the project does not know can be relied on: near two
 * of its outer walls, and wholly away from where the other piece is.
 */
function soundCorner(
  disputes: readonly Dispute[],
  start: Vec2,
  legs: readonly Leg[]
) {
  return legs.every(({ touch: { wall }, distance }) => {
    const end = start[wall.axis] + wall.sign * distance
    const low = [...start]
    const high = [...start]
    low[wall.axis] = Math.min(low[wall.axis], end)
    high[wall.axis] = Math.max(high[wall.axis], end)
    return (
      wall.cutout === null &&
      Math.abs(wall.placed - start[wall.axis]) <= WHOLE_CORNER &&
      disputes.every(({ zone }) =>
        [0, 1].some(
          (axis) =>
            low[axis] >= zone.max[axis] + DISPUTE_ROOM ||
            high[axis] <= zone.min[axis] - DISPUTE_ROOM
        )
      )
    )
  })
}

/** Whether a stretch at a depth is clear of every piece for sure, its walls' faces apart. */
function voidAlong(
  world: World,
  known: readonly Known[],
  box: Rect,
  axis: 0 | 1,
  z: number,
  room: number
) {
  return known.every(({ piece, placing }) => {
    const top = topOf(piece)
    const wide = world.radiusBelow(Math.max(0, top.z + top.error - z))
    return placing.outside(box, roomAlong(axis, 0, wide + room))
  })
}

/** Out over a wall from a start on the piece, down beside it and back to it. */
function leg(
  world: World,
  known: readonly Known[],
  { placing }: Known,
  walls: readonly Wall[],
  start: Vec2,
  axis: 0 | 1,
  sign: 1 | -1,
  z: number,
  atLeast = 0
): Leg | null {
  const across = start[axis === 0 ? 1 : 0]
  const { ball } = world
  for (const wall of walls) {
    if (wall.axis !== axis || wall.sign !== sign) continue
    if ((placing.placed(wall, across) - start[axis]) * sign < 0) continue
    const [low, high] = placing.span(wall, ...grown(across, ball + 1))
    const [inner, outer] = sign > 0 ? [low, high] : [high, low]
    if (
      (inner - start[axis]) * sign < ball + 1 ||
      !placing.inside(
        rectAlong(axis, start[axis], inner, across),
        roomAlong(axis, 0, ball + 1)
      )
    )
      continue
    for (const room of roomsBeside(wall)) {
      const distance = Math.max(
        atLeast,
        DISTANCES.min,
        Math.ceil(2 * ((outer - start[axis]) * sign + ball + room)) / 2
      )
      if (distance > DISTANCES.max) continue
      const landing = start[axis] + sign * distance
      const at: Vec2 = axis === 0 ? [landing, across] : [across, landing]
      const beyond = landing + sign * (ball + room)
      const face: Vec2 = axis === 0 ? [inner, across] : [across, inner]
      if (
        inArea(world, at) &&
        voidAlong(
          world,
          known,
          rectAlong(axis, outer, beyond, across),
          axis,
          z,
          room
        ) &&
        clearOfObstacles(world, [at, face], z, room)
      )
        return {
          room,
          distance,
          touch: {
            wall,
            across,
            expected: [low + sign * ball, high + sign * ball],
          },
        }
    }
    return null
  }
  return null
}

/** The routines that start on a piece's top. */
function topShots(world: World, known: readonly Known[], each: Known): Shot[] {
  const { piece, placing } = each
  const { left, right, front, back } = piece.outer
  const walls = pieceWalls(piece)
  const top = topOf(piece)
  const depth = depthOf(piece)
  const z = top.z - depth
  const shots: Shot[] = []
  const disputes = disputesFor(world, piece)
  for (const x of steps(Math.ceil(left.placed) + 2, right.placed - 2, GRID))
    for (const y of steps(Math.ceil(front.placed) + 2, back.placed - 2, GRID)) {
      const start: Vec2 = [x, y]
      const over: Rect = { min: start, max: start }
      const topRoom = ROOMS.find(
        (room) =>
          placing.inside(over, [world.ball + room, world.ball + room]) &&
          clearOfObstacles(world, [start], top.z - top.error, room)
      )
      if (!topRoom) continue
      const out = (axis: 0 | 1, sign: 1 | -1, atLeast?: number) =>
        leg(world, known, each, walls, start, axis, sign, z, atLeast)
      const base = { plateId: piece.plateId, start, depth }
      const toX = { [-1]: out(0, -1), 1: out(0, 1) }
      const toY = { [-1]: out(1, -1), 1: out(1, 1) }
      for (const signX of [-1, 1] as const)
        for (const signY of [-1, 1] as const) {
          const [legX, legY] = [toX[signX], toY[signY]]
          if (!legX || !legY) continue
          if (disputes.length && !soundCorner(disputes, start, [legX, legY]))
            continue
          shots.push({
            ...base,
            routine: "outside-corner",
            corner: `${signY < 0 ? "front" : "back"}-${signX < 0 ? "left" : "right"}`,
            distance: [legX.distance, legY.distance],
            touches: [legX.touch, legY.touch],
            room: Math.min(topRoom, legX.room, legY.room),
          })
        }
      if (disputes.length) continue
      for (const axis of [0, 1] as const) {
        const legs = axis === 0 ? toX : toY
        const [minus, plus] = [legs[-1], legs[1]]
        if (!minus || !plus) continue
        // Both sides are reached from the start by the same distance.
        const distance = Math.max(minus.distance, plus.distance)
        const [low, high] = [out(axis, -1, distance), out(axis, 1, distance)]
        if (!low || !high || low.distance !== high.distance) continue
        shots.push({
          ...base,
          routine: "boss-center",
          axes: axis === 0 ? "x" : "y",
          distance: [low.distance, low.distance],
          touches: [low.touch, high.touch],
          room: Math.min(topRoom, low.room, high.room),
        })
      }
    }
  return shots
}

/** The routines that go down between two walls, one of them at least of this piece. */
function gapShots(world: World, known: readonly Known[], each: Known): Shot[] {
  const { piece } = each
  const own = topOf(piece)
  // Down in a gap, what a piece truly is matters all around.
  if (disputesFor(world, piece).length) return []
  const walls = known.flatMap((one) =>
    pieceWalls(one.piece).map((wall) => ({ wall, one }))
  )
  const { left, right, front, back } = piece.outer
  const shots: Shot[] = []
  const reaches = (point: Vec2, axis: 0 | 1, sign: 1 | -1, z: number) => {
    const across = point[axis === 0 ? 1 : 0]
    let nearest: Reached | null = null
    for (const { wall, one } of walls) {
      if (wall.axis !== axis || wall.sign === sign) continue
      const away = (one.placing.placed(wall, across) - point[axis]) * sign
      if (away <= 0 || away > GAP_LIMIT) continue
      const [low, high] = one.placing.span(
        wall,
        ...grown(across, world.ball + 1)
      )
      const [inner, outer] = sign > 0 ? [high, low] : [low, high]
      const clear = (outer - point[axis]) * sign - world.ball
      if (
        clear < ROOMS[2] ||
        !one.placing.inside(
          rectAlong(axis, inner, inner + sign * BACKING, across),
          roomAlong(axis, 0, world.ball + 1)
        )
      )
        continue
      const room = roomsBeside(wall).find(
        (value) =>
          clear >= value &&
          voidAlong(
            world,
            known,
            rectAlong(axis, point[axis], outer, across),
            axis,
            z,
            value
          ) &&
          clearOfObstacles(
            world,
            [point, axis === 0 ? [inner, across] : [across, inner]],
            z,
            value
          )
      )
      if (!room) continue
      if (!nearest || (nearest.inner - inner) * sign > 0)
        nearest = { one, wall, inner, room }
    }
    return nearest
  }
  /** The tip's height that meets every one of these pieces, on the bed; null where none does. */
  const heightFor = (pieces: readonly Piece[]) => {
    const z = Math.min(
      ...pieces.map((one) => {
        const top = topOf(one)
        return top.z - (one === piece ? 0 : top.error) - depthOf(one)
      })
    )
    const lowest = Math.max(...pieces.map((one) => one.rest))
    return z - own.error >= lowest ? z : null
  }
  const lowest = heightFor(world.pieces) ?? own.z - depthOf(piece)
  for (const x of steps(Math.floor(left.placed) - 20, right.placed + 20, GRID))
    for (const y of steps(
      Math.floor(front.placed) - 20,
      back.placed + 20,
      GRID
    )) {
      const point: Vec2 = [x, y]
      if (!inArea(world, point)) continue
      for (const axis of [0, 1] as const) {
        const [low, high] = [
          reaches(point, axis, -1, lowest),
          reaches(point, axis, 1, lowest),
        ]
        if (!low || !high || (low.one !== each && high.one !== each)) continue
        const z = heightFor([low.one.piece, high.one.piece])
        if (z === null || z < lowest) continue
        const away = [point[axis] - low.inner, high.inner - point[axis]]
        const reach = Math.ceil(
          Math.max(...away, (away[0] + away[1]) / 2) + ROOMS[2]
        )
        if (reach > DISTANCES.max) continue
        const across = point[axis === 0 ? 1 : 0]
        const touch = ({ one, wall }: Reached, sign: 1 | -1): Touch => {
          const [least, most] = one.placing.span(wall, across)
          return {
            wall,
            across,
            expected: [least - sign * world.ball, most - sign * world.ball],
          }
        }
        shots.push({
          plateId: piece.plateId,
          routine: "pocket-center",
          axes: axis === 0 ? "x" : "y",
          start: point,
          distance: [
            Math.max(DISTANCES.min, reach),
            Math.max(DISTANCES.min, reach),
          ],
          depth: own.z - z,
          touches: [touch(low, -1), touch(high, 1)],
          room: Math.min(low.room, high.room),
        })
      }
    }
  return shots
}
