/** Whether a kept measure is what tells where a plate's stock lies. */
import type { Plate } from "../../../plate/plate"
import type { Checkpoint } from "./checkpoint"
import { estimateOf } from "./estimate"
import { mapWalls } from "./walls"
import { pieceOf } from "./world"

/** How near where probing found it a stock still counts as placed there, mm. */
export const IN_PLACE = 0.05

/**
 * Whether the plate's stock lies where the walls touched along both axes put it: not when the
 * measure was never applied, nor once the stock has moved, by hand or by another photo.
 */
export function measuredInPlace(
  plate: Plate,
  checkpoint: Checkpoint,
  ball: number
): boolean {
  const piece = pieceOf(plate, plate.name)
  const saved = checkpoint.pieces.find(({ plateId }) => plateId === plate.id)
  if (!piece || !saved) return false
  const readings = new Map(saved.walls.map((wall) => [wall.id, wall.readings]))
  const { placed, corner } = estimateOf(
    mapWalls(piece, (wall) => ({
      ...wall,
      readings: readings.get(wall.id) ?? [],
    })),
    ball
  )
  return (
    placed[0] &&
    placed[1] &&
    corner.every(
      (at, axis) => Math.abs(at - plate.setup.stockAnchor[axis]) <= IN_PLACE
    )
  )
}
