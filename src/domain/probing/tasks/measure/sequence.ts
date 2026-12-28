/**
 * The programs a measure runs one after the other: the next from what is known, and before any
 * runs, those there would be were every piece where the project has it.
 */
import type { Plate } from "../../../plate/plate"
import { contactsOf, ingest } from "./ingest"
import { nextShots } from "./plan"
import { programFor } from "./program"
import type { MeasureContext } from "./program"
import { topOf } from "./shots"
import type { Shot } from "./shots"
import { PROGRAM_LIMIT } from "./plan"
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

/** The contacts a shot reports from a piece exactly where it is thought to be. */
function idealContacts(world: World, shot: Shot) {
  const piece = world.pieces.find(({ plateId }) => plateId === shot.plateId)
  const z = piece ? topOf(piece).z : 0
  const [x, y] = shot.start
  const points: [number, number, number][] =
    shot.routine === "pocket-center" ? [] : [[x, y, z]]
  for (const { wall, across, expected } of shot.touches) {
    const at = (expected[0] + expected[1]) / 2
    points.push(wall.axis === 0 ? [at, across, z] : [across, at, z])
  }
  return points.flatMap((point) => [point, point])
}

/**
 * What the programs would be, one at a time, and the world as each leaves it: an estimate, since
 * each really depends on what the one before finds.
 */
export function* forecast(context: MeasureContext, start: World) {
  let world = start
  for (let index = 0; index < PROGRAM_LIMIT; index += 1) {
    const program = nextProgram(context, world)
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
