/**
 * What a measure says of each piece: its place, turn, sizes, cut-outs and top, how far the project
 * had it, and every wall that was not touched, with the reason.
 */
import type { Vec2 } from "../../../geometry/frame"
import { estimateOf } from "./estimate"
import type { Estimate } from "./estimate"
import { leftOver } from "./plan"
import { LEAST_THICKNESS, topOf, depthOf } from "./shots"
import { PLACED_ERROR, pieceWalls } from "./walls"
import type { Piece, Wall } from "./walls"
import { ROOMS, clearOfObstacles } from "./world"
import type { World } from "./world"

/** Why a wall was not touched. */
export type Reason =
  /** The probe would come too close to a fixture or a screw, or to another piece. */
  | { readonly code: "obstacle" | "piece"; readonly name: string }
  /** Beyond where the machine reaches; a piece too thin to touch its sides; no safe way there. */
  | { readonly code: "area" | "thin" | "path" }
  /** The measure ended before it. */
  | { readonly code: "stopped" }

export type Unmeasured = {
  readonly wall: Pick<Wall, "id" | "cutout" | "side">
  readonly reason: Reason
}

export type PieceReport = {
  readonly plateId: string
  readonly name: string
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
  } | null
  /** Its top as the project has it: what it rests on and its thickness as entered. */
  readonly rest: number
  readonly thickness: number
  readonly slope: Slope | null
  readonly unmeasured: readonly Unmeasured[]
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

/** What most often keeps the probe from coming down beside a wall, along what there is of it. */
function reasonOf(
  world: World,
  piece: Piece,
  wall: Wall,
  [from, to]: readonly [number, number]
): Reason {
  if (piece.thickness < LEAST_THICKNESS) return { code: "thin" }
  const known = topOf(piece)
  const z = known.z - depthOf(piece)
  const away = PLACED_ERROR + world.ball + ROOMS[2]
  const at = wall.placed + wall.sign * away
  const votes = new Map<string, { reason: Reason; count: number }>()
  const vote = (reason: Reason) => {
    const key = JSON.stringify(reason)
    votes.set(key, { reason, count: (votes.get(key)?.count ?? 0) + 1 })
  }
  for (let across = from; across <= to; across += 2) {
    const point: Vec2 = wall.axis === 0 ? [at, across] : [across, at]
    const { min, max } = world.area
    if (
      [0, 1].some((axis) => point[axis] < min[axis] || point[axis] > max[axis])
    )
      vote({ code: "area" })
    for (const name of new Set(
      world.obstacles
        .filter(
          (obstacle) =>
            !clearOfObstacles(
              { ...world, obstacles: [obstacle] },
              [point],
              z,
              ROOMS[2]
            )
        )
        .map((obstacle) => obstacle.name)
    ))
      vote({ code: "obstacle", name })
    for (const other of world.pieces) {
      if (other === piece) continue
      const reach = world.radiusBelow(0) + 2 * PLACED_ERROR
      const { left, right, front, back } = other.outer
      if (
        point[0] > left.placed - reach &&
        point[0] < right.placed + reach &&
        point[1] > front.placed - reach &&
        point[1] < back.placed + reach
      )
        vote({ code: "piece", name: other.name })
    }
  }
  const [most] = [...votes.values()].sort((a, b) => b.count - a.count)
  return most ? most.reason : { code: "path" }
}

/** Every piece as measured so far. `stopped` when the measure ended before it was done. */
export function reportOf(world: World, stopped: boolean): PieceReport[] {
  const left = leftOver(world).walls
  return world.pieces.map((piece) => {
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
      estimate,
      moved: [moved(0), moved(1)],
      placed: { width, depth },
      top: heights.length
        ? {
            mean: heights.reduce((sum, z) => sum + z, 0) / heights.length,
            lowest: Math.min(...heights),
            highest: Math.max(...heights),
            points: heights.length,
          }
        : null,
      rest: piece.rest,
      thickness: piece.thickness,
      slope: slopeOf(piece),
      unmeasured: left
        .filter(({ wall }) =>
          pieceWalls(piece).some(({ id }) => id === wall.id)
        )
        .map(({ wall, stretch }) => ({
          wall: { id: wall.id, cutout: wall.cutout, side: wall.side },
          reason: stopped
            ? { code: "stopped" as const }
            : reasonOf(world, piece, wall, stretch),
        })),
    }
  })
}
