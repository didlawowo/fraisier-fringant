import type { MeasureProgram } from "./sequence"
import { pieceWalls } from "./walls"
import type { World } from "./world"

export type MeasureStep = {
  readonly kind: "edges" | "cutouts" | "top"
  readonly plateId: string
}

/** The step of the probing currently running, or null when there is none. */
export function measureStep(
  program: MeasureProgram | null,
  routines: number
): MeasureStep | null {
  if (
    !program ||
    !Number.isInteger(routines) ||
    routines < 0 ||
    routines >= program.shots.length
  )
    return null
  const shot = program.shots[routines]
  if (shot.touches.length === 0) return { kind: "top", plateId: shot.plateId }
  // Between two pieces, a routine started from one may touch the other's cut-out.
  const cutout = shot.touches.find(({ wall }) => wall.cutout !== null)
  if (cutout) return { kind: "cutouts", plateId: cutout.wall.plateId }
  return { kind: "edges", plateId: shot.plateId }
}

/**
 * Whether a stop requires checking the probe before measuring again. Plates that changed or a
 * refusal ask for nothing between two programs; with one `sent`, the probe may have been moving.
 */
export function needsProbeCheck(code: string, sent = false): boolean {
  if (code === "user") return false
  return sent || !["changed", "refused"].includes(code)
}

/** The points a world keeps, as a program counts them: the probe touches each place twice. */
export const pointsFound = ({ pieces }: Pick<World, "pieces">) =>
  pieces.reduce(
    (sum, piece) =>
      sum +
      2 * piece.tops.length +
      2 * pieceWalls(piece).flatMap(({ readings }) => readings).length,
    0
  )
