import { toMicrometre } from "../primitives"
import { stockFootprint } from "./footprint"
import type { StockOutline, StockRectangle } from "./footprint"
import type { StockCutout } from "./stock"

export type CutoutHandle =
  | "left"
  | "right"
  | "front"
  | "back"
  | "front-left"
  | "front-right"
  | "back-left"
  | "back-right"

type Edges = {
  left: number
  right: number
  front: number
  back: number
}

const MINIMUM_SIZE = 1

/** The eight handles and their position in the stock coordinate system. */
export function cutoutHandles(
  cut: StockCutout
): { handle: CutoutHandle; x: number; y: number }[] {
  const left = cut.x
  const right = cut.x + cut.width
  const front = cut.y
  const back = cut.y + cut.depth
  const middleX = left + cut.width / 2
  const middleY = front + cut.depth / 2
  return [
    { handle: "left", x: toMicrometre(left), y: toMicrometre(middleY) },
    { handle: "right", x: toMicrometre(right), y: toMicrometre(middleY) },
    { handle: "front", x: toMicrometre(middleX), y: toMicrometre(front) },
    { handle: "back", x: toMicrometre(middleX), y: toMicrometre(back) },
    { handle: "front-left", x: toMicrometre(left), y: toMicrometre(front) },
    {
      handle: "front-right",
      x: toMicrometre(right),
      y: toMicrometre(front),
    },
    { handle: "back-left", x: toMicrometre(left), y: toMicrometre(back) },
    {
      handle: "back-right",
      x: toMicrometre(right),
      y: toMicrometre(back),
    },
  ]
}

function cutAt(stock: StockOutline, index: number): StockRectangle {
  const cut = stock.cutouts?.[index]
  if (!cut) throw new RangeError(`No cutout at index ${index}.`)
  return cut
}

function edges(cut: StockRectangle): Edges {
  return {
    left: cut.x,
    right: cut.x + cut.width,
    front: cut.y,
    back: cut.y + cut.depth,
  }
}

function roundedCutout(value: Edges): StockCutout {
  return {
    x: toMicrometre(value.left),
    y: toMicrometre(value.front),
    width: toMicrometre(value.right - value.left),
    depth: toMicrometre(value.back - value.front),
  }
}

function clamp(value: number, minimum: number, maximum: number): number {
  if (value < minimum) return minimum
  if (value > maximum) return maximum
  return value
}

function minimumSize(size: number): number {
  if (size < MINIMUM_SIZE) return Math.max(0, size)
  return MINIMUM_SIZE
}

/** A minimum side at a position, brought onto the stock's edge when it comes within reach. */
const lowSide = (value: number, maximum: number) =>
  clamp(value < MINIMUM_SIZE ? 0 : value, 0, maximum)

/** The same for a maximum side, whose edge is the size of the stock. */
const highSide = (value: number, minimum: number, limit: number) =>
  clamp(value > limit - MINIMUM_SIZE ? limit : value, minimum, limit)

function draggedEdges(
  stock: StockOutline,
  cut: StockRectangle,
  handle: CutoutHandle,
  to: { x: number; y: number }
): Edges {
  const next = edges(cut)
  const minWidth = minimumSize(cut.width)
  const minDepth = minimumSize(cut.depth)
  const sides = handle.split("-")
  if (sides.includes("left")) next.left = lowSide(to.x, next.right - minWidth)
  if (sides.includes("right"))
    next.right = highSide(to.x, next.left + minWidth, stock.width)
  if (sides.includes("front")) next.front = lowSide(to.y, next.back - minDepth)
  if (sides.includes("back"))
    next.back = highSide(to.y, next.front + minDepth, stock.depth)
  return next
}

/** A side's travel, stopped at the stock's edges and brought onto one within reach. */
function travel(
  by: number,
  minimum: number,
  maximum: number,
  limit: number
): number {
  if (by === 0) return 0
  if (maximum + by > limit - MINIMUM_SIZE) return limit - maximum
  if (minimum + by < MINIMUM_SIZE) return -minimum
  return by
}

function movedEdges(
  stock: StockOutline,
  cut: StockRectangle,
  by: { dx: number; dy: number }
): Edges {
  const { left, right, front, back } = edges(cut)
  const dx = travel(by.dx, left, right, stock.width)
  const dy = travel(by.dy, front, back, stock.depth)
  return {
    left: left + dx,
    right: right + dx,
    front: front + dy,
    back: back + dy,
  }
}

/** The cutout after bringing one handle to the requested point. Cutouts may overlap. */
export function dragCutoutHandle(
  stock: StockOutline,
  index: number,
  handle: CutoutHandle,
  to: { x: number; y: number }
): StockCutout {
  const cut = cutAt(stock, index)
  if (!Number.isFinite(to.x) || !Number.isFinite(to.y)) return cut
  return roundedCutout(draggedEdges(stock, cut, handle, to))
}

/** The cutout after translating it by the requested offset. Cutouts may overlap. */
export function moveCutout(
  stock: StockOutline,
  index: number,
  by: { dx: number; dy: number }
): StockCutout {
  const cut = cutAt(stock, index)
  if (!Number.isFinite(by.dx) || !Number.isFinite(by.dy)) return cut
  const moved = roundedCutout(movedEdges(stock, cut, by))
  return {
    ...moved,
    width: toMicrometre(cut.width),
    depth: toMicrometre(cut.depth),
  }
}

/** A small rectangle centred in the largest visible rectangle of solid material. */
export function defaultCutout(stock: StockOutline): StockCutout | null {
  let largest: StockRectangle | null = null
  for (const cell of stockFootprint(stock)) {
    if (!largest || cell.width * cell.depth > largest.width * largest.depth)
      largest = cell
  }
  if (!largest) return null
  const width = largest.width / 2
  const depth = largest.depth / 2
  return {
    x: toMicrometre(largest.x + (largest.width - width) / 2),
    y: toMicrometre(largest.y + (largest.depth - depth) / 2),
    width: toMicrometre(width),
    depth: toMicrometre(depth),
  }
}
