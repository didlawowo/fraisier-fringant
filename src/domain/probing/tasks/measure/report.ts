/**
 * What a measure says of each piece: its place, turn, sizes, cut-outs and top, how far the project
 * had it, and every wall that was not touched, with the reason.
 */
import type { Vec2 } from "../../../geometry/frame"
import { estimateOf } from "./estimate"
import type { Estimate } from "./estimate"
import { leftOver } from "./plan"
import { LEAST_THICKNESS, topOf, depthOf } from "./shots"
import {
  CORNER_RADIUS,
  PLACED_ERROR,
  pieceWalls,
  placingOf,
  settle,
} from "./walls"
import type { Piece, Wall } from "./walls"
import { ROOMS, clearOfObstacles } from "./world"
import type { World } from "./world"

/** Why a wall was not touched. */
export type Reason =
  /** The probe would come too close to a fixture or a screw, or to another piece. */
  | { readonly code: "obstacle" | "piece"; readonly name: string }
  /** Beyond where the machine reaches; beside the tool sensor; a piece too thin to touch its sides; no safe way there. */
  | { readonly code: "area" | "sensor" | "thin" | "path" }
  /** Only the ends of a cut-out's wall are free, and its corners may be rounded there. */
  | { readonly code: "corner" }
  /** This piece or that one has a cut-out there that the project does not know. */
  | { readonly code: "cutout"; readonly name: string }
  /** The measure ended before it. */
  | { readonly code: "stopped" }

export type Unmeasured = {
  readonly wall: Pick<Wall, "id" | "cutout" | "side">
  readonly reason: Reason
}

export type PieceReport = {
  readonly plateId: string
  readonly name: string
  /** The measure was of another piece only: nothing here was to be touched. */
  readonly outside: boolean
  readonly estimate: Estimate
  /** How far its middle is from where the project had it, mm; null along an axis not touched. */
  readonly moved: readonly [number | null, number | null]
  /** What the project had, mm. */
  readonly placed: { readonly width: number; readonly depth: number }
  /**
   * How high its top stands on the bed, mm: not its thickness, which a gap under it or a worn
   * wasteboard changes. Null when it was not touched.
   */
  readonly top: {
    readonly mean: number
    readonly lowest: number
    readonly highest: number
    readonly points: number
    /** Every height, where it was read on the bed. */
    readonly touches: Piece["tops"]
    /**
     * Its heights differ by more than touches do: the piece is askew or bent, maybe with a chip
     * under it.
     */
    readonly uneven: boolean
    /** The farthest a height is from the plane through all, mm; null with fewer than four. */
    readonly flatness: number | null
  } | null
  /** Its top as the project has it: what it rests on and its thickness as entered. */
  readonly rest: number
  readonly thickness: number
  readonly slope: Slope | null
  readonly unmeasured: readonly Unmeasured[]
  /**
   * The cut-out walls told by a single contact: their edges have burrs, and alone a contact on
   * one looks like the wall.
   */
  readonly touchedOnce: readonly Pick<Wall, "id" | "cutout" | "side">[]
}

/** How the top rises, mm per mm along X and Y. */
export type Slope = {
  readonly x: number
  readonly y: number
  /** The steepest it is, degrees. */
  readonly degrees: number
}

/** The sheet of the bed three points must at least span to tell a slope, mm². */
const SLOPE_AREA = 400

/** The plane through the touches of a top; null when they are too few, or nearly on one line. */
export function slopeOf({ tops }: Pick<Piece, "tops">): Slope | null {
  if (tops.length < 3) return null
  const middle = (value: (top: Piece["tops"][number]) => number) =>
    tops.reduce((sum, top) => sum + value(top), 0) / tops.length
  const [cx, cy, cz] = [
    middle((top) => top.at[0]),
    middle((top) => top.at[1]),
    middle((top) => top.z),
  ]
  let [xx, xy, yy, xz, yz] = [0, 0, 0, 0, 0]
  for (const { at, z } of tops) {
    const [x, y] = [at[0] - cx, at[1] - cy]
    xx += x * x
    xy += x * y
    yy += y * y
    xz += x * (z - cz)
    yz += y * (z - cz)
  }
  const spread = xx * yy - xy * xy
  if (spread < SLOPE_AREA ** 2) return null
  const x = (xz * yy - yz * xy) / spread
  const y = (yz * xx - xz * xy) / spread
  return { x, y, degrees: (Math.atan(Math.hypot(x, y)) * 180) / Math.PI }
}

/** The heights of a flat piece lying flat are within this, mm. */
const UNEVEN = 0.15

/** How far the touches of a top are from the plane through them; null when any plane fits. */
function flatnessOf(piece: Piece): number | null {
  const slope = piece.tops.length > 3 && slopeOf(piece)
  if (!slope) return null
  const offs = piece.tops.map(
    ({ at, z }) => z - slope.x * at[0] - slope.y * at[1]
  )
  const middle = offs.reduce((sum, off) => sum + off, 0) / offs.length
  return Math.max(...offs.map((off) => Math.abs(off - middle)))
}

/** What most often keeps the probe from coming down beside a wall, along what there is of it. */
function reasonOf(
  world: World,
  piece: Piece,
  wall: Wall,
  [from, to]: readonly [number, number]
): Reason {
  if (piece.thickness < LEAST_THICKNESS) return { code: "thin" }
  const dispute = world.disputes.find(({ plates }) =>
    plates.includes(piece.plateId)
  )
  if (dispute)
    return {
      code: "cutout",
      name: dispute.names[dispute.plates[0] === piece.plateId ? 1 : 0],
    }
  const known = topOf(piece)
  const z = known.z - depthOf(piece)
  const away = PLACED_ERROR + world.ball + ROOMS[2]
  const own = placingOf(piece, world.ball)
  const others = world.pieces
    .filter((other) => other !== piece)
    .map((other) => ({ other, placing: placingOf(other, world.ball) }))
  const ends = pieceWalls(piece).filter(
    ({ cutout, axis }) =>
      wall.cutout !== null && cutout === wall.cutout && axis !== wall.axis
  )
  const votes = new Map<string, { reason: Reason; count: number }>()
  const vote = (reason: Reason) => {
    const key = JSON.stringify(reason)
    votes.set(key, { reason, count: (votes.get(key)?.count ?? 0) + 1 })
  }
  for (let across = from; across <= to; across += 2) {
    const at = own.placed(wall, across) + wall.sign * away
    const point: Vec2 = wall.axis === 0 ? [at, across] : [across, at]
    const { min, max } = world.area
    if (
      [0, 1].some((axis) => point[axis] < min[axis] || point[axis] > max[axis])
    )
      vote({ code: "area" })
    for (const reason of world.obstacles
      .filter(
        (obstacle) =>
          !clearOfObstacles(
            { ...world, obstacles: [obstacle] },
            [point],
            z,
            ROOMS[2]
          )
      )
      .map((obstacle): Reason =>
        obstacle.sensor
          ? { code: "sensor" }
          : { code: "obstacle", name: obstacle.name }
      ))
      vote(reason)
    for (const { other, placing } of others) {
      const top = topOf(other)
      const reach =
        world.radiusBelow(Math.max(0, top.z + top.error - z)) + ROOMS[2]
      if (!placing.outside({ min: point, max: point }, [reach, reach]))
        vote({ code: "piece", name: other.name })
    }
    if (ends.some(({ placed }) => Math.abs(across - placed) < CORNER_RADIUS))
      vote({ code: "corner" })
  }
  const most = [...votes.values()].sort((a, b) => b.count - a.count).at(0)
  return most ? most.reason : { code: "path" }
}

/**
 * Every piece as measured so far. `stopped` when the measure ended before it was done; `only` is
 * the plate of the one piece it was asked for, when it was not for all.
 */
export function reportOf(
  world: World,
  stopped: boolean,
  only: string | null = null
): PieceReport[] {
  const left = leftOver(world).walls
  return world.pieces.map((piece) => {
    const outside = only !== null && piece.plateId !== only
    const estimate = estimateOf(piece, world.ball)
    const { outer } = piece
    const width = outer.right.placed - outer.left.placed
    const depth = outer.back.placed - outer.front.placed
    const heights = piece.tops.map((top) => top.z)
    const middle: Vec2 = [
      outer.left.placed + width / 2,
      outer.front.placed + depth / 2,
    ]
    const moved = (axis: 0 | 1) =>
      estimate.placed[axis] ? estimate.centre[axis] - middle[axis] : null
    return {
      plateId: piece.plateId,
      name: piece.name,
      outside,
      estimate,
      moved: [moved(0), moved(1)],
      placed: { width, depth },
      top: heights.length
        ? {
            mean: heights.reduce((sum, z) => sum + z, 0) / heights.length,
            lowest: Math.min(...heights),
            highest: Math.max(...heights),
            points: heights.length,
            touches: piece.tops,
            uneven: Math.max(...heights) - Math.min(...heights) > UNEVEN,
            flatness: flatnessOf(piece),
          }
        : null,
      rest: piece.rest,
      thickness: piece.thickness,
      slope: slopeOf(piece),
      unmeasured: left
        .filter(
          ({ wall }) =>
            !outside && pieceWalls(piece).some(({ id }) => id === wall.id)
        )
        .map(({ wall, stretch }) => ({
          wall: { id: wall.id, cutout: wall.cutout, side: wall.side },
          reason: stopped
            ? { code: "stopped" as const }
            : reasonOf(world, piece, wall, stretch),
        })),
      touchedOnce: settle(piece)
        .walls.filter(
          ({ cutout, readings }) => cutout !== null && readings.length === 1
        )
        .map(({ id, cutout, side }) => ({ id, cutout, side })),
    }
  })
}
