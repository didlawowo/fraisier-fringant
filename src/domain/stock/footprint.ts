import { toMicrometre } from "../primitives"

/** A rectangle in millimetres, relative to the minimum corner of a stock. */
export type StockRectangle = {
  x: number
  y: number
  width: number
  depth: number
}

export type StockOutline = Pick<StockRectangle, "width" | "depth"> & {
  readonly cutouts?: readonly StockRectangle[]
}

/**
 * The material left after subtracting the union of the through-cutouts.
 * The disjoint cell interiors tile the material exactly; their closed edges
 * count as material for contact checks. Both holes and notches are supported.
 * Edges are taken to the micrometre: a cut-out that ends at the stock's edge
 * leaves no sliver there.
 */
export function stockFootprint({
  width,
  depth,
  cutouts = [],
}: StockOutline): StockRectangle[] {
  const coordinates = (values: number[]) =>
    [...new Set(values.map(toMicrometre))].sort((a, b) => a - b)
  const cuts = cutouts.map((cut) => ({
    left: toMicrometre(cut.x),
    right: toMicrometre(cut.x + cut.width),
    front: toMicrometre(cut.y),
    back: toMicrometre(cut.y + cut.depth),
  }))
  const xs = coordinates([
    0,
    width,
    ...cuts.flatMap((cut) => [cut.left, cut.right]),
  ])
  const ys = coordinates([
    0,
    depth,
    ...cuts.flatMap((cut) => [cut.front, cut.back]),
  ])
  const cells: StockRectangle[] = []
  for (const [i, x] of xs.slice(0, -1).entries()) {
    for (const [j, y] of ys.slice(0, -1).entries()) {
      const right = xs[i + 1]
      const back = ys[j + 1]
      if (
        cuts.some(
          (cut) =>
            cut.left <= x &&
            cut.front <= y &&
            cut.right >= right &&
            cut.back >= back
        )
      )
        continue
      cells.push({ x, y, width: right - x, depth: back - y })
    }
  }
  return cells
}
