import type { MeasureProgram } from "./sequence"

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
  if (shot.touches.some(({ wall }) => wall.cutout !== null))
    return { kind: "cutouts", plateId: shot.plateId }
  return { kind: "edges", plateId: shot.plateId }
}

/** Whether a stop requires checking the probe before measuring again. */
export function needsProbeCheck(code: string): boolean {
  return !["user", "changed", "refused"].includes(code)
}
