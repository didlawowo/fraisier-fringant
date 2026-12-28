/**
 * What to touch next to know every wall of every piece: the walls not touched yet, and enough
 * second touches to tell how each piece is turned. Each program is for one piece, holds only
 * what is safe with what is known when it starts, and what it finds makes the next ones possible.
 */
import { shotsOf } from "./shots"
import type { Shot } from "./shots"
import { TURN_SPAN, pieceWalls, placingOf, settle, turnsTold } from "./walls"
import type { Piece, Wall } from "./walls"
import type { World } from "./world"

/** The most programs one measure runs. */
export const PROGRAM_LIMIT = 12
/**
 * The most routines in each: a Z1 once stopped reading a program 448 bytes in, as if it ended
 * there (2026-12-28, firmware 1.1.13), and two routines take less than that.
 */
const ROUTINE_LIMIT = 2
/** A wall's stretch shorter than this is not worth looking for, mm. */
const LEAST_STRETCH = 5

/** A wall's stretch of the bed where it has material on one side and none on the other. */
export function wallStretch(
  piece: Piece,
  wall: Wall
): readonly [number, number] | null {
  const placing = placingOf(piece, 0)
  const middle = (one: Wall, across: number) => {
    const [low, high] = placing.span(one, across)
    return (low + high) / 2
  }
  const holds = (x: number, y: number) => {
    const within = (one: Wall) =>
      ((one.axis === 0 ? x : y) - middle(one, one.axis === 0 ? y : x)) *
        one.sign <=
      0
    return (
      Object.values(piece.outer).every(within) &&
      piece.cutouts.every((cut) =>
        Object.values(cut).some((one: Wall | undefined) => one && within(one))
      )
    )
  }
  const { outer } = piece
  const [from, to] =
    wall.axis === 0
      ? [outer.front.placed, outer.back.placed]
      : [outer.left.placed, outer.right.placed]
  let longest: [number, number] | null = null
  let since: number | null = null
  const end = (at: number) => {
    if (since !== null && at - since > (longest ? longest[1] - longest[0] : 0))
      longest = [since, at]
    since = null
  }
  for (let across = from + 0.5; across < to; across += 1) {
    const at = middle(wall, across)
    const probe = (away: number) =>
      wall.axis === 0
        ? holds(at + wall.sign * away, across)
        : holds(across, at + wall.sign * away)
    if (probe(-0.5) && !probe(0.5)) since ??= across - 0.5
    else end(across - 0.5)
  }
  end(to)
  const found = longest as [number, number] | null
  return found && found[1] - found[0] >= LEAST_STRETCH ? found : null
}

type Need = {
  readonly wall: Wall
  readonly stretch: readonly [number, number]
  /** Where it was touched, or will be by then. */
  readonly touched: number[]
  /** Where a contact was out of line: nothing there tells where the wall is. */
  readonly spoiled: readonly number[]
}

/** How far apart two touches must be along a wall to tell its turn, mm. */
const turnSpan = ([from, to]: readonly [number, number]) =>
  Math.max(TURN_SPAN, 0.4 * (to - from))

function needsOf(world: World): Map<string, Need> {
  return new Map(
    world.pieces.flatMap((piece) => {
      const { walls, burrs } = settle(pieceWalls(piece))
      return walls.flatMap((wall) => {
        const stretch = wallStretch(piece, wall)
        if (!stretch) return []
        const touched = wall.readings.map((reading) => reading.across)
        const spoiled = burrs
          .filter((burr) => burr.wall.id === wall.id)
          .map((burr) => burr.reading.across)
        return [[wall.id, { wall, stretch, touched, spoiled }] as const]
      })
    })
  )
}

/** Whether a piece's turn is told and confirmed: two touches may be of a burr and an edge. */
const turned = (needs: ReadonlyMap<string, Need>, plateId: string) =>
  [...needs.values()]
    .filter((need) => need.wall.plateId === plateId)
    .reduce(
      (told, { touched, stretch }) =>
        told + turnsTold(touched, turnSpan(stretch)),
      0
    ) > 1

/** How near a contact out of line another one is likely out of line too, mm. */
const SPOILED = 8

/** What a routine would add; nothing when every wall it meets has said all that is asked. */
function worth(shot: Shot, needs: ReadonlyMap<string, Need>): number {
  let value = 0
  for (const { wall, across } of shot.touches) {
    const need = needs.get(wall.id)
    if (!need || need.spoiled.some((at) => Math.abs(at - across) < SPOILED))
      continue
    const [from, to] = need.stretch
    const length = to - from
    if (!need.touched.length) {
      // Far from the middle, a second touch at the other end tells the turn best.
      const off = Math.abs(across - (from + to) / 2) / length
      value += 3 + (wall.cutout === null ? 0.5 * off : -0.5 * off)
      continue
    }
    if (turned(needs, wall.plateId)) continue
    const all = [...need.touched, across]
    const least = turnSpan(need.stretch)
    const span = Math.max(...all) - Math.min(...all)
    if (turnsTold(all, least) > turnsTold(need.touched, least))
      value += 0.8 + (0.8 * span) / length
  }
  return value
}

/** How far apart starts of one routine for the same walls are worth trying one after the other, mm. */
const APART = 7

/** Whether two routines would touch the same walls from about the same place. */
const alike = (a: Shot, b: Shot) =>
  a.routine === b.routine &&
  Math.hypot(a.start[0] - b.start[0], a.start[1] - b.start[1]) < APART &&
  a.touches.every((touch, index) => touch.wall.id === b.touches[index]?.wall.id)

/**
 * The next program: its routines, all for one piece, the first touching its top. Null when
 * nothing left to learn can be reached safely. `allowed` has the last word on a
 * program's routines together.
 */
export function nextShots(
  world: World,
  allowed: (shots: readonly Shot[]) => boolean
): Shot[] | null {
  const shots = shotsOf(world)
  const refused = new Set<Shot>()
  let best: { shots: Shot[]; value: number } | null = null
  for (const { plateId } of world.pieces) {
    const own = shots.filter((shot) => shot.plateId === plateId)
    const needs = needsOf(world)
    const chosen: Shot[] = []
    let value = 0
    const pick = (candidates: readonly Shot[], least: number) => {
      const ranked = candidates
        .filter((shot) => !refused.has(shot))
        .map((shot) => ({
          shot,
          gain: worth(shot, needs),
        }))
        .filter(({ gain }) => gain > least)
        .map((each) => ({ ...each, rank: each.gain + 0.2 * each.shot.room }))
        .sort((a, b) => b.rank - a.rank)
      const declined: Shot[] = []
      for (const each of ranked) {
        if (declined.some((shot) => alike(shot, each.shot))) continue
        if (allowed([...chosen, each.shot])) return each
        declined.push(each.shot)
        // Refused alone, it is no better with others.
        if (!chosen.length) refused.add(each.shot)
      }
      return null
    }
    const add = ({ shot, gain }: { shot: Shot; gain: number }) => {
      chosen.push(shot)
      value += gain
      for (const { wall, across } of shot.touches)
        needs.get(wall.id)?.touched.push(across)
    }
    const onTop = own.filter((shot) => shot.routine !== "pocket-center")
    const first = pick(onTop, 0)
    if (first) add(first)
    while (chosen.length && chosen.length < ROUTINE_LIMIT) {
      const next = pick(own, 0)
      if (!next) break
      add(next)
    }
    if (!first) {
      // Only gaps are left: they still need the top touched first, wherever it is easiest.
      const gap = own.some((shot) => worth(shot, needs) > 0)
      const top = gap && pick(onTop, -1)
      if (gap && top) {
        add(top)
        while (chosen.length < ROUTINE_LIMIT) {
          const next = pick(own, 0)
          if (!next) break
          add(next)
        }
      }
    }
    if (value > (best?.value ?? 0)) best = { shots: ordered(chosen), value }
  }
  return best?.shots ?? null
}

/** The routines that touch the top first, each followed by the nearest left. */
function ordered(shots: readonly Shot[]): Shot[] {
  const left = [...shots]
  const done: Shot[] = []
  while (left.length) {
    const last = done.at(-1)
    const far = (shot: Shot) => {
      const gap = shot.routine === "pocket-center" ? 1000 : 0
      if (!last) return gap
      return (
        gap +
        Math.hypot(shot.start[0] - last.start[0], shot.start[1] - last.start[1])
      )
    }
    left.sort((a, b) => far(a) - far(b))
    done.push(left.shift()!)
  }
  return done
}

/** The walls that were never touched, and the pieces whose turn is not told. */
export function leftOver(world: World) {
  const needs = needsOf(world)
  return {
    walls: [...needs.values()].filter((need) => !need.touched.length),
    turns: world.pieces.filter(({ plateId }) => !turned(needs, plateId)),
  }
}
