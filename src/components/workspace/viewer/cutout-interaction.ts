import { cutoutHandles } from "@/domain/stock/cutout-handles"
import type { CutoutHandle } from "@/domain/stock/cutout-handles"
import type { StockCutout } from "@/domain/stock/stock"
import { stockTurned } from "@/domain/plate/stock-turn"
import { toMicrometre } from "@/domain/primitives"
import type { Point3 } from "@/domain/primitives"
import type { ViewerPlate } from "./viewer-input"

/** A cutout selected in both the Prepare panel and the bed viewer. */
export type CutoutSelection = {
  readonly plateId: string
  readonly index: number
}

/** The cutout shown at its dragged position, without a workspace command yet. */
export type CutoutDrag = CutoutSelection & {
  readonly cut: StockCutout
}

export type CutoutHandlePosition = {
  readonly handle: CutoutHandle
  readonly position: Point3
}

/** The eight handles on the stock's top, in bed coordinates. */
export function cutoutHandlePositions(
  plate: ViewerPlate,
  index: number,
  preview?: StockCutout
): CutoutHandlePosition[] {
  const { stock, stockAnchor, stockTurn } = plate
  const cut = preview ?? stock?.cutouts?.[index]
  if (!stock || !cut) return []
  const turned = stockTurned({ stock, stockAnchor, stockTurn })
  const z = stockAnchor[2] + stock.height + 0.2
  return cutoutHandles(cut).map(({ handle, x, y }) => {
    const [bedX, bedY] = turned([stockAnchor[0] + x, stockAnchor[1] + y])
    return { handle, position: [bedX, bedY, z] }
  })
}

/** A bed point expressed in the stock's unturned coordinate system. */
export function stockLocalPoint(
  plate: Pick<ViewerPlate, "stock" | "stockAnchor" | "stockTurn">,
  point: { x: number; y: number }
): { x: number; y: number } | null {
  const { stock, stockAnchor, stockTurn = 0 } = plate
  if (!stock) return null
  const middleX = stockAnchor[0] + stock.width / 2
  const middleY = stockAnchor[1] + stock.depth / 2
  const angle = (-stockTurn * Math.PI) / 180
  const cosine = Math.cos(angle)
  const sine = Math.sin(angle)
  const dx = point.x - middleX
  const dy = point.y - middleY
  return {
    x: toMicrometre(middleX + dx * cosine - dy * sine - stockAnchor[0]),
    y: toMicrometre(middleY + dx * sine + dy * cosine - stockAnchor[1]),
  }
}

/** The last cutout containing a bed point, or null over solid material or empty space. */
export function cutoutAt(
  plate: ViewerPlate,
  point: { x: number; y: number }
): number | null {
  const local = stockLocalPoint(plate, point)
  const cuts = plate.stock?.cutouts
  if (!local || !cuts) return null
  for (let index = cuts.length - 1; index >= 0; index--) {
    const cut = cuts[index]
    if (
      local.x >= cut.x &&
      local.x <= cut.x + cut.width &&
      local.y >= cut.y &&
      local.y <= cut.y + cut.depth
    )
      return index
  }
  return null
}

/** The handle nearest a CSS-pixel point, within `radius` pixels. */
export function nearestCutoutHandle(
  handles: readonly CutoutHandlePosition[],
  at: { x: number; y: number },
  project: (position: Point3) => { x: number; y: number },
  radius = 9
): CutoutHandle | null {
  let nearest: CutoutHandle | null = null
  let distance = radius
  for (const handle of handles) {
    const shown = project(handle.position)
    const away = Math.hypot(shown.x - at.x, shown.y - at.y)
    if (away <= distance) {
      nearest = handle.handle
      distance = away
    }
  }
  return nearest
}

/** The four corners of a cutout, in bed coordinates, in perimeter order. */
export function cutoutOutlinePositions(
  plate: ViewerPlate,
  index: number,
  preview?: StockCutout
): Point3[] {
  const handles = cutoutHandlePositions(plate, index, preview)
  const corners = [
    "front-left",
    "front-right",
    "back-right",
    "back-left",
  ] as const
  return corners.flatMap((handle) => {
    const found = handles.find((candidate) => candidate.handle === handle)
    return found ? [found.position] : []
  })
}
