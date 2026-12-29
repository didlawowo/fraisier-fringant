/** Where a stock turned on the bed truly is: about its middle, counterclockwise seen from above. */
import type { Vec2 } from "../geometry/frame"
import { rectCorners } from "../geometry/rect"
import { toMicrometre } from "../primitives"
import type { Point3 } from "../primitives"

/** The most a stock may be turned, degrees: beyond, it is another way round, not askew. */
export const STOCK_TURN_LIMIT = 5

/** What a stock's place on the bed is read from; its anchor is its lowest corner before the turn. */
export type PlacedStock = {
  readonly stock: { readonly width: number; readonly depth: number }
  readonly stockAnchor: Point3
  readonly stockTurn?: number
}

/** Takes a point of the stock, as if it were square to the bed, to where the turn puts it. */
export function stockTurned({
  stock,
  stockAnchor: [x, y],
  stockTurn = 0,
}: PlacedStock): (point: Vec2) => Vec2 {
  if (!stockTurn) return (point) => point
  const [middleX, middleY] = [x + stock.width / 2, y + stock.depth / 2]
  const angle = (stockTurn * Math.PI) / 180
  const [cosine, sine] = [Math.cos(angle), Math.sin(angle)]
  return ([px, py]) => {
    const [dx, dy] = [px - middleX, py - middleY]
    return [
      toMicrometre(middleX + dx * cosine - dy * sine),
      toMicrometre(middleY + dx * sine + dy * cosine),
    ]
  }
}

/** The stock's corners on the bed: front-left, front-right, back-right, back-left. */
export function stockCorners(placed: PlacedStock): Vec2[] {
  const { stock, stockAnchor } = placed
  const [x, y] = stockAnchor
  return rectCorners({
    min: [x, y],
    max: [x + stock.width, y + stock.depth],
  }).map(stockTurned(placed))
}

/** How far a turn takes the stock's edges across the bed at their ends, in X and in Y, mm. */
export function turnShift({ stock, stockTurn = 0 }: PlacedStock): Vec2 {
  const sine = Math.abs(Math.sin((stockTurn * Math.PI) / 180))
  return [(stock.depth / 2) * sine, (stock.width / 2) * sine]
}
