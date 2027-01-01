import type {
  ViewerProblem,
  ViewerProblemRef,
} from "@/components/workspace/bed-viewer"
import type { Diagnostic } from "@/domain/diagnostics"
import { contourFrame } from "@/domain/cutting/contour-frame"
import { dimensions } from "@/domain/cutting/contour-setup"
import type { ContourSource } from "@/domain/cutting/source"
import type { Plate } from "@/domain/plate/plate"
import type { Point3 } from "@/domain/primitives"

/** How near the shape's handle a problem's badge would stand over it, in millimetres. */
const HANDLE_REACH = 15

/** Where the handle that resizes the shape is, on its plate's bed. */
function handleOnBed(plate: Plate, { shape }: ContourSource): Point3 | null {
  const { stock } = plate.setup
  if (!stock) return null
  const { x, y, width, height } = dimensions(shape)
  return contourFrame({ ...plate.setup, stock }).pointOnBed([
    x + width / 2,
    shape.kind === "circle" ? y : y + height / 2,
    0,
  ])
}

/** The contour's problems with their keys, those that block it first. */
export const leadingFirst = <T extends { diagnostic: Diagnostic }>(
  problems: readonly T[]
): T[] => [
  ...problems.filter(({ diagnostic }) => diagnostic.severity === "error"),
  ...problems.filter(({ diagnostic }) => diagnostic.severity !== "error"),
]

/**
 * The markers of the contour being edited: of all that blocks it, one only, the one shown or else
 * the first. A badge that would cover the handle resizing the shape stands beside it.
 */
export function contourMarkers(
  plate: Plate,
  source: ContourSource,
  problems: readonly ViewerProblem[],
  shown: ViewerProblemRef | null
): ViewerProblem[] {
  const errors = problems.filter(({ severity }) => severity === "error")
  const leading =
    errors.find(
      ({ plateId, key }) => shown?.plateId === plateId && shown.key === key
    ) ?? errors.at(0)
  const handle = handleOnBed(plate, source)
  return problems
    .filter((problem) => problem.severity !== "error" || problem === leading)
    .map((problem) => {
      const [place] = problem.places
      if (!handle || place.kind !== "point") return problem
      const away = Math.hypot(place.at[0] - handle[0], place.at[1] - handle[1])
      return away < HANDLE_REACH ? { ...problem, beside: true } : problem
    })
}
