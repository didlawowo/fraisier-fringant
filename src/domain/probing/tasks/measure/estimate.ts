/** A piece as its touched walls tell it: its place, its turn, its size and its cut-outs. */
import type { Vec2 } from "../../../geometry/frame"
import { toMicrometre } from "../../../primitives"
import type { StockRectangle } from "../../../stock/footprint"
import { SIDES, lineAt, settle, wallLine } from "./walls"
import type { Burr, Piece, Side, Wall } from "./walls"

/** A size between two walls, and whether both were touched. */
export type Size = { readonly value: number; readonly measured: boolean }

export type Estimate = {
  /** The middle of the piece on the bed. */
  readonly centre: Vec2
  /** Its lowest corner on the bed were it square to the bed, about its middle. */
  readonly corner: Vec2
  /** Whether a wall along each axis was touched, which places it. */
  readonly placed: readonly [x: boolean, y: boolean]
  /** Its turn on the bed, degrees counterclockwise; null when nothing tells it. */
  readonly turn: number | null
  /** Whether a touch beyond the two that give the turn agrees with it. */
  readonly turnConfirmed: boolean
  readonly width: Size
  readonly depth: Size
  readonly cutouts: readonly (StockRectangle & {
    /** The walls it has that were touched, and those that were not. */
    readonly touched: readonly Side[]
    readonly untouched: readonly Side[]
  })[]
  /**
   * How far off a size read between two walls may be per degree of a turn nothing tells, mm: they
   * were not touched opposite one another. Null when the turn is known, or no size was read.
   */
  readonly skew: number | null
  /** The contacts out of line with their wall, which count for nothing else here. */
  readonly burrs: readonly Burr[]
}

/** The piece's estimate from readings with a ball of this radius; what is not read stays as placed. */
export function estimateOf(piece: Piece, radius: number): Estimate {
  const { walls, burrs, turn } = settle(piece)
  const sound = new Map(walls.map((wall) => [wall.id, wall]))
  const cosine = 1 / Math.hypot(1, turn.slope)
  const { left, right, front, back } = piece.outer
  const at = (wall: Wall, across: number) => {
    const line = wallLine(sound.get(wall.id) ?? wall, turn, radius)
    return line && lineAt(line, across)
  }
  const between = (low: Wall, high: Wall, across: number): Vec2 => {
    const size = high.placed - low.placed
    const [a, b] = [at(low, across), at(high, across)]
    if (a !== null) return [a, b ?? a + size / cosine]
    if (b !== null) return [b - size / cosine, b]
    // Neither tells: the size stays the project's, seen square to the bed.
    const middle = (low.placed + high.placed) / 2
    return [middle - size / cosine / 2, middle + size / cosine / 2]
  }
  let centre: Vec2 = [
    (left.placed + right.placed) / 2,
    (front.placed + back.placed) / 2,
  ]
  for (let pass = 0; pass < 4; pass += 1) {
    const [x0, x1] = between(left, right, centre[1])
    const [y0, y1] = between(front, back, centre[0])
    centre = [(x0 + x1) / 2, (y0 + y1) / 2]
  }
  const [x0, x1] = between(left, right, centre[1])
  const [y0, y1] = between(front, back, centre[0])
  const [width, depth] = [(x1 - x0) * cosine, (y1 - y0) * cosine]
  const read = (wall: Wall | undefined) => !!wall?.readings.length
  /** A wall's place in the piece's own frame, from its lowest corner. */
  const local = (wall: Wall) => {
    const { axis } = wall
    const middle = [width, depth][axis] / 2
    const touched = at(wall, centre[axis === 0 ? 1 : 0])
    if (touched !== null) return (touched - centre[axis]) * cosine + middle
    return wall.placed - (axis === 0 ? left : front).placed
  }
  const cutouts = piece.cutouts.map((cut) => {
    const span = (low: Side, high: Side, size: number): Vec2 => {
      const [a, b] = [cut[low], cut[high]]
      if (!a || !b) return [a ? local(a) : 0, b ? local(b) : size]
      const wide = b.placed - a.placed
      if (read(a) && !read(b)) return [local(a), local(a) + wide]
      if (read(b) && !read(a)) return [local(b) - wide, local(b)]
      return [local(a), local(b)]
    }
    const within = (value: number, size: number) =>
      toMicrometre(Math.min(size, Math.max(0, value)))
    const [cutLeft, cutRight] = span("left", "right", width)
    const [cutFront, cutBack] = span("front", "back", depth)
    const [x, y] = [within(cutLeft, width), within(cutFront, depth)]
    const sides = SIDES.filter((side) => cut[side])
    return {
      x,
      y,
      width: toMicrometre(within(cutRight, width) - x),
      depth: toMicrometre(within(cutBack, depth) - y),
      touched: sides.filter((side) => read(cut[side])),
      untouched: sides.filter((side) => !read(cut[side])),
    }
  })
  const apart = (
    [
      [left, right],
      [front, back],
    ] as const
  ).flatMap(([low, high]) => {
    const [a, b] = [low, high].map((wall) =>
      wallLine(sound.get(wall.id) ?? wall, turn, radius)
    )
    return a && b ? [Math.abs(a.across - b.across)] : []
  })
  const skew =
    turn.measured || !apart.length
      ? null
      : Math.max(...apart) * Math.tan(Math.PI / 180)
  return {
    centre,
    corner: [
      toMicrometre(centre[0] - width / 2),
      toMicrometre(centre[1] - depth / 2),
    ],
    placed: [read(left) || read(right), read(front) || read(back)],
    turnConfirmed: turn.measured && turn.confirmed,
    turn: turn.measured ? (Math.atan(turn.slope) * 180) / Math.PI : null,
    width: { value: toMicrometre(width), measured: read(left) && read(right) },
    depth: { value: toMicrometre(depth), measured: read(front) && read(back) },
    cutouts,
    skew,
    burrs,
  }
}
