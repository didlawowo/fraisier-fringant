import { gapBetween } from "@/domain/geometry/convex"
import type { Vec2 } from "@/domain/geometry/frame"
import { boundsOf, rectCorners } from "@/domain/geometry/rect"
import type { Point3 } from "@/domain/primitives"
import { stockFootprint } from "@/domain/stock/footprint"
import type { Stock } from "@/domain/stock/stock"
import { plateLabel } from "./plate"
import type { Plate, PlateSetup } from "./plate"
import { stockTurned } from "./stock-turn"

/** A plate as the bed reads it: what it is called, and where its stock sits on the bed. */
export type BedPlate = Pick<Plate, "id" | "name"> & {
  readonly setup: Pick<PlateSetup, "stock" | "stockAnchor" | "stockTurn">
}

/**
 * A closed box in bed coordinates; parts, when present, tile the actual stock. A turned one has
 * its true corners in `footprint`, in order around it, and its min and max hold them all.
 */
type Bounds = {
  readonly min: Point3
  readonly max: Point3
  readonly footprint?: readonly Vec2[]
}
export type StockBox = Bounds & { readonly parts?: readonly Bounds[] }

/** The conservative bounding box, also used by probing; null without stock. */
export function stockBox(plate: BedPlate): StockBox | null {
  const { stock, stockAnchor, stockTurn } = plate.setup
  if (!stock) return null
  const { width, depth, height } = stock
  return stockShape({ width, depth, height }, stockAnchor, stockTurn)
}

/** Stock occupancy in bed coordinates, without changing the probing bounding box. */
export function stockShape(
  stock: Pick<Stock, "width" | "depth" | "height" | "cutouts">,
  anchor: Point3,
  stockTurn = 0
): StockBox {
  const [x, y, z] = anchor
  const top = z + stock.height
  const turned = stockTurned({ stock, stockAnchor: anchor, stockTurn })
  const placed = (min: Point3, max: Point3): Bounds => {
    if (!stockTurn) return { min, max }
    const footprint = rectCorners({ min, max }).map(turned)
    const extent = boundsOf(footprint) ?? { min, max }
    return {
      min: [extent.min[0], extent.min[1], z],
      max: [extent.max[0], extent.max[1], top],
      footprint,
    }
  }
  const box: StockBox = placed(anchor, [x + stock.width, y + stock.depth, top])
  if (!stock.cutouts?.length) return box
  return {
    ...box,
    parts: stockFootprint(stock).map((cell) =>
      placed(
        [x + cell.x, y + cell.y, z],
        [x + cell.x + cell.width, y + cell.y + cell.depth, top]
      )
    ),
  }
}

export function plateStockShape(plate: BedPlate): StockBox | null {
  const { stock, stockAnchor, stockTurn } = plate.setup
  return stock ? stockShape(stock, stockAnchor, stockTurn) : null
}

/**
 * Whether two stocks are on each other: they share a point, so a gap of nothing already counts
 * as touching, on every axis.
 */
export function stocksTouch(a: StockBox, b: StockBox): boolean {
  if (!boxesTouch(a, b)) return false
  return (a.parts ?? [a]).some((left) =>
    (b.parts ?? [b]).some((right) => boxesTouch(left, right))
  )
}

function boxesTouch(a: Bounds, b: Bounds): boolean {
  const within = ([0, 1, 2] as const).every(
    (axis) => a.min[axis] <= b.max[axis] && b.min[axis] <= a.max[axis]
  )
  if (!within || !(a.footprint ?? b.footprint)) return within
  return (
    gapBetween(a.footprint ?? rectCorners(a), b.footprint ?? rectCorners(b)) <=
    0
  )
}

/**
 * The plates whose stock touches this plate's, named as the Plates list names them. Two plates
 * on one bed may hold different work, but their stock cannot overlap: the machine would cut
 * one into the other.
 */
export function touchingStocks(
  plate: BedPlate,
  plates: readonly BedPlate[]
): readonly string[] {
  const own = plateStockShape(plate)
  if (!own) return []
  const touching: string[] = []
  plates.forEach((other, index) => {
    if (other.id === plate.id) return
    const box = plateStockShape(other)
    if (box && stocksTouch(own, box)) touching.push(plateLabel(other, index))
  })
  return touching
}
