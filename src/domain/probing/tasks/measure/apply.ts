/** Gives the project what a measure found, as one step to undo. */
import type { Vec2 } from "../../../geometry/frame"
import type { Plate, PlateSetup } from "../../../plate/plate"
import { stockTurned } from "../../../plate/stock-turn"
import type { PlacedStock } from "../../../plate/stock-turn"
import { toMicrometre } from "../../../primitives"
import type { WorkspaceCommand } from "../../../workspace/workspace"
import type { PieceReport } from "./report"

/**
 * Whether a piece has something to take: it was touched along an axis. Its thickness stays as
 * entered.
 */
export const applies = ({ estimate }: PieceReport) =>
  estimate.placed[0] || estimate.placed[1]

/** How near the stock's edge or middle a work origin is on it, mm: twice what turning rounds. */
const ON_STOCK = 0.002

/** A distance along a side as long as `before`, on the same side now `after`: ends and middle stay. */
function carried(at: number, before: number, after: number): number {
  if (Math.abs(at - before) <= ON_STOCK) return after
  if (Math.abs(at - before / 2) <= ON_STOCK) return after / 2
  return Math.abs(at) <= ON_STOCK ? 0 : at
}

/**
 * Where a work origin goes with its stock as measured: one on a corner, an edge or the middle
 * stays there; any other keeps its distances from the front-left corner.
 */
function carriedOrigin(
  { workOrigin, stockAnchor, stockTurn = 0 }: PlateSetup,
  before: PlacedStock["stock"],
  after: PlacedStock
): Vec2 {
  const [x, y] = stockTurned({
    stock: before,
    stockAnchor,
    stockTurn: -stockTurn,
  })([workOrigin[0], workOrigin[1]])
  const [atX, atY] = after.stockAnchor
  return stockTurned(after)([
    toMicrometre(
      atX + carried(x - stockAnchor[0], before.width, after.stock.width)
    ),
    toMicrometre(
      atY + carried(y - stockAnchor[1], before.depth, after.stock.depth)
    ),
  ])
}

/**
 * Moves each measured stock, with the design and work origin on it, and gives it the sizes and
 * cut-outs found, and its turn once a third touch agrees with it; what was not touched stays as
 * the project has it. Null when nothing was found.
 */
export function applyMeasure(
  reports: readonly PieceReport[],
  plates: readonly Plate[]
): WorkspaceCommand | null {
  const commands = reports.filter(applies).flatMap((report) => {
    const plate = plates.find(({ id }) => id === report.plateId)
    const stock = plate?.setup.stock
    if (!plate || !stock) return []
    const { corner, width, depth, cutouts, turn, turnConfirmed } =
      report.estimate
    const { setup } = plate
    const [x, y, z] = setup.stockAnchor
    const target = { plateId: plate.id }
    const delta = [toMicrometre(corner[0] - x), toMicrometre(corner[1] - y), 0]
    const moved: WorkspaceCommand[] = delta.some((value) => value !== 0)
      ? [
          {
            ...target,
            type: "plate.moveItem",
            item: { kind: "stock" },
            delta: delta as [number, number, number],
            measured: true,
          },
        ]
      : []
    const turned =
      turn !== null && turnConfirmed ? Number(turn.toFixed(3)) : undefined
    const origin = carriedOrigin(setup, stock, {
      stock: { width: width.value, depth: depth.value },
      stockAnchor: [toMicrometre(corner[0]), toMicrometre(corner[1]), z],
      stockTurn: turned ?? setup.stockTurn,
    })
    const sized: WorkspaceCommand = {
      ...target,
      type: "plate.setup",
      patch: {
        ...(turned !== undefined && { stockTurn: turned }),
        workOrigin: [...origin, setup.workOrigin[2]],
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
