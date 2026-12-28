/** What a measure tells while it is prepared and while it runs: how long, how far, what holds what. */
import { namedFixtures } from "../../../fixtures/definitions"
import { fixtureSolids, solidOutline } from "../../../fixtures/solids"
import { gapBetween } from "../../../geometry/convex"
import { plateStockShape } from "../../../plate/bed-conflicts"
import { plateLabel } from "../../../plate/plate"
import type { Plate } from "../../../plate/plate"
import type { MachineProbing } from "../../strategy"
import type { MeasureProgram } from "./sequence"
import { pieceWalls } from "./walls"
import type { Piece } from "./walls"

/** How long programs take on a machine that was timed, s; null on another. */
export function measureSeconds(
  programs: readonly MeasureProgram[],
  pace: MachineProbing["pace"]
): number | null {
  if (!pace) return null
  const routines = programs.reduce((sum, { shots }) => sum + shots.length, 0)
  return (
    pace.calibration + programs.length * pace.program + routines * pace.routine
  )
}

/** The walls of a piece that were touched, of all it has. */
export function touchedWalls(piece: Piece) {
  const walls = pieceWalls(piece)
  return {
    touched: walls.filter(({ readings }) => readings.length > 0).length,
    all: walls.length,
  }
}

export type Clamp = {
  readonly plateId: string
  readonly fixtureId: string
  readonly name: string
  /** The pieces under it; several when it holds them together. */
  readonly pieces: readonly string[]
}

/** The clamps on the bed, each with every piece it is over, whatever plate it belongs to. */
export function clampsOver(plates: readonly Plate[]): Clamp[] {
  const pieces = plates.flatMap((plate, index) => {
    const shape = plateStockShape(plate)
    if (!shape) return []
    const parts = (shape.parts ?? [shape]).map((part) => solidOutline(part))
    return [{ name: plateLabel(plate, index), parts }]
  })
  return plates.flatMap((plate) =>
    namedFixtures(plate.setup.fixtures).flatMap(
      ({ instance, name }): Clamp[] => {
        if (!instance.enabled || instance.definition.kind !== "clamp") return []
        const solids = fixtureSolids([instance]).map(solidOutline)
        return [
          {
            plateId: plate.id,
            fixtureId: instance.id,
            name,
            pieces: pieces
              .filter(({ parts }) =>
                parts.some((part) =>
                  solids.some((solid) => gapBetween(part, solid) <= 0)
                )
              )
              .map((piece) => piece.name),
          },
        ]
      }
    )
  )
}
