/**
 * The programs a measure runs one after the other: the next from what is known, and before any
 * runs, those there would be were every piece where the project has it.
 */
import type { Plate } from "../../../plate/plate"
import { contactsOf, ingest } from "./ingest"
import { nextShots, PROGRAM_LIMIT } from "./plan"
import { programFor } from "./program"
import type { MeasureContext } from "./program"
import { topOf } from "./shots"
import type { Shot } from "./shots"
import { lineAt, placedLine, settle, wallLine } from "./walls"
import type { Piece, Wall } from "./walls"
import type { World } from "./world"

export type MeasureProgram = {
  readonly shots: readonly Shot[]
  readonly plate: Plate
}

/** The next program with what is known; null when nothing left can be reached safely. */
export function nextProgram(
  context: MeasureContext,
  world: World
): MeasureProgram | null {
  const shots = nextShots(
    world,
    (tried) => programFor(context, world, tried) !== null
  )
  const plate = shots && programFor(context, world, shots)
  return plate ? { shots, plate } : null
}

/** Where a ball most likely meets a wall: on the line it was touched along, or where the project has it. */
function likelyAt(
  piece: Piece | undefined,
  wall: Wall,
  across: number,
  ball: number
) {
  if (!piece) return wall.placed + wall.sign * ball
  const { walls, turn } = settle(piece)
  const known = walls.find(({ id }) => id === wall.id)
  const line = known && wallLine(known, turn, 0)
  return line
    ? lineAt(line, across)
    : lineAt(placedLine(piece, wall), across) + wall.sign * ball
}

/** The contacts a shot reports from a piece exactly where it is thought to be. */
function idealContacts(world: World, shot: Shot) {
  const piece = world.pieces.find(({ plateId }) => plateId === shot.plateId)
  const z = piece ? topOf(piece).z : 0
  const [x, y] = shot.start
  const points: [number, number, number][] =
    shot.routine === "pocket-center" ? [] : [[x, y, z]]
  for (const { wall, across } of shot.touches) {
    const own = world.pieces.find(({ plateId }) => plateId === wall.plateId)
    const at = likelyAt(own, wall, across, world.ball)
    points.push(wall.axis === 0 ? [at, across, z] : [across, at, z])
  }
  return points.flatMap((point) => [point, point])
}

/**
 * What the programs would be, one at a time, and the world as each leaves it: an estimate, since
 * each really depends on what the one before finds. A measure that goes on starts with `first`,
 * and one that is for a single piece chooses what follows with `following`.
 */
export function* forecast(
  context: MeasureContext,
  start: World,
  first?: MeasureProgram | null,
  following: (world: World) => MeasureProgram | null = (world) =>
    nextProgram(context, world)
) {
  let world = start
  for (let index = 0; index < PROGRAM_LIMIT; index += 1) {
    const program = index === 0 && first ? first : following(world)
    if (!program) return
    const after = ingest(
      world,
      program.shots,
      program.shots.map((shot) => idealContacts(world, shot))
    )
    if (!after.ok) return
    world = after.world
    yield { program, world }
  }
}

/** How many contacts programs report. */
export const contactCount = (programs: readonly MeasureProgram[]) =>
  programs
    .flatMap(({ shots }) => shots)
    .reduce((sum, shot) => sum + contactsOf(shot), 0)
