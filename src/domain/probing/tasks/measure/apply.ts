/** Gives the project what a measure found, as one step to undo. */
import type { Plate } from "../../../plate/plate"
import { toMicrometre } from "../../../primitives"
import type { WorkspaceCommand } from "../../../workspace/workspace"
import type { PieceReport } from "./report"

/**
 * Whether a piece has something to take: it was touched along an axis. A turn beyond what a
 * rectangle square to the bed can hold is never applied, and its thickness stays as entered.
 */
export const applies = ({ estimate }: PieceReport) =>
  estimate.placed[0] || estimate.placed[1]

/**
 * Moves each measured stock, with the design and work origin on it, and gives it the sizes and
 * cut-outs found; what was not touched stays as the project has it. Null when nothing was found.
 */
export function applyMeasure(
  reports: readonly PieceReport[],
  plates: readonly Plate[]
): WorkspaceCommand | null {
  const commands = reports.filter(applies).flatMap((report) => {
    const plate = plates.find(({ id }) => id === report.plateId)
    const stock = plate?.setup.stock
    if (!plate || !stock) return []
    const { corner, width, depth, cutouts } = report.estimate
    const [x, y] = plate.setup.stockAnchor
    const target = { plateId: plate.id }
    const delta = [toMicrometre(corner[0] - x), toMicrometre(corner[1] - y), 0]
    const moved: WorkspaceCommand[] = delta.some((value) => value !== 0)
      ? [
          {
            ...target,
            type: "plate.moveItem",
            item: { kind: "stock" },
            delta: delta as [number, number, number],
          },
        ]
      : []
    const sized: WorkspaceCommand = {
      ...target,
      type: "plate.setup",
      patch: {
        stock: {
          ...stock,
          width: width.value,
          depth: depth.value,
          ...(cutouts.length && {
            cutouts: cutouts.map((cut) => ({
              x: cut.x,
              y: cut.y,
              width: cut.width,
              depth: cut.depth,
            })),
          }),
        },
      },
    }
    return [...moved, sized]
  })
  return commands.length ? { type: "batch", commands } : null
}
