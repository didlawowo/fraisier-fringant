import type { Vec2, XYZ } from "../geometry/frame"
import type { Point3 } from "../primitives"
import type { PlateSetup } from "../plate/plate"
import type { Stock } from "../stock/stock"

/** The clearance checker sees the unturned stock; NC is written in the plate's work frame.
 * Keep full precision through the rigid transform so arcs retain their radius. */
export function contourFrame(
  setup: Pick<PlateSetup, "stockAnchor" | "stockTurn" | "workOrigin"> & {
    stock: Pick<Stock, "width" | "depth" | "height">
  }
) {
  const { stock, stockAnchor, stockTurn = 0, workOrigin } = setup
  const [x, y, z] = stockAnchor
  const [cx, cy] = [stock.width / 2, stock.depth / 2]
  const angle = (stockTurn * Math.PI) / 180
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  const bed = ([u, v]: Vec2): Vec2 => [
    x + cx + (u - cx) * cos - (v - cy) * sin,
    y + cy + (u - cx) * sin + (v - cy) * cos,
  ]
  const local = ([u, v]: Vec2): Vec2 => [
    cx + (u - x - cx) * cos + (v - y - cy) * sin,
    cy - (u - x - cx) * sin + (v - y - cy) * cos,
  ]
  const work = (point: Vec2): Vec2 => {
    const [u, v] = bed(point)
    return [u - workOrigin[0], v - workOrigin[1]]
  }
  return {
    local,
    work,
    bottomZ: z - workOrigin[2],
    topZ: z + stock.height - workOrigin[2],
    pointOnBed: ([u, v, w]: XYZ<"work">): Point3 => [
      ...bed([u, v]),
      w + workOrigin[2],
    ],
  }
}
