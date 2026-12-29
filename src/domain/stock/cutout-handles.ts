import { toMicrometre } from "../primitives"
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

type Interval = {
  enter: number
  exit: number
}

const MINIMUM_SIZE = 1
const EPSILON = 1e-10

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

function snapToStock(
  value: number,
  edge: "minimum" | "maximum",
  limit: number
): number {
  if (edge === "minimum" && value < MINIMUM_SIZE) return 0
  if (edge === "maximum" && value > limit - MINIMUM_SIZE) return limit
  return value
}

function draggedEdges(
  stock: StockOutline,
  cut: StockRectangle,
  handle: CutoutHandle,
  to: { x: number; y: number }
): Edges {
  const start = edges(cut)
  const minWidth = minimumSize(cut.width)
  const minDepth = minimumSize(cut.depth)
  let left = start.left
  let right = start.right
  let front = start.front
  let back = start.back

  switch (handle) {
    case "left": {
      const target = snapToStock(to.x, "minimum", stock.width)
      left = clamp(target, 0, right - minWidth)
      break
    }
    case "right": {
      const target = snapToStock(to.x, "maximum", stock.width)
      right = clamp(target, left + minWidth, stock.width)
      break
    }
    case "front": {
      const target = snapToStock(to.y, "minimum", stock.depth)
      front = clamp(target, 0, back - minDepth)
      break
    }
    case "back": {
      const target = snapToStock(to.y, "maximum", stock.depth)
      back = clamp(target, front + minDepth, stock.depth)
      break
    }
    case "front-left": {
      left = clamp(
        snapToStock(to.x, "minimum", stock.width),
        0,
        right - minWidth
      )
      front = clamp(
        snapToStock(to.y, "minimum", stock.depth),
        0,
        back - minDepth
      )
      break
    }
    case "front-right": {
      right = clamp(
        snapToStock(to.x, "maximum", stock.width),
        left + minWidth,
        stock.width
      )
      front = clamp(
        snapToStock(to.y, "minimum", stock.depth),
        0,
        back - minDepth
      )
      break
    }
    case "back-left": {
      left = clamp(
        snapToStock(to.x, "minimum", stock.width),
        0,
        right - minWidth
      )
      back = clamp(
        snapToStock(to.y, "maximum", stock.depth),
        front + minDepth,
        stock.depth
      )
      break
    }
    case "back-right": {
      right = clamp(
        snapToStock(to.x, "maximum", stock.width),
        left + minWidth,
        stock.width
      )
      back = clamp(
        snapToStock(to.y, "maximum", stock.depth),
        front + minDepth,
        stock.depth
      )
      break
    }
  }
  return { left, right, front, back }
}

function movedEdges(
  stock: StockOutline,
  cut: StockRectangle,
  by: { dx: number; dy: number }
): Edges {
  const start = edges(cut)
  let dx = clamp(by.dx, -start.left, stock.width - start.right)
  let dy = clamp(by.dy, -start.front, stock.depth - start.back)
  if (dx > 0 && start.right + dx > stock.width - MINIMUM_SIZE) {
    dx = stock.width - start.right
  } else if (dx < 0 && start.left + dx < MINIMUM_SIZE) {
    dx = -start.left
  }
  if (dy > 0 && start.back + dy > stock.depth - MINIMUM_SIZE) {
    dy = stock.depth - start.back
  } else if (dy < 0 && start.front + dy < MINIMUM_SIZE) {
    dy = -start.front
  }
  return {
    left: start.left + dx,
    right: start.right + dx,
    front: start.front + dy,
    back: start.back + dy,
  }
}

function overlaps(a: Edges, b: Edges): boolean {
  return (
    a.left < b.right && a.right > b.left && a.front < b.back && a.back > b.front
  )
}

/** The part of the path where two intervals on one axis overlap. */
function axisOverlap(
  startMinimum: number,
  startMaximum: number,
  endMinimum: number,
  endMaximum: number,
  otherMinimum: number,
  otherMaximum: number
): Interval | null {
  let enter = 0
  let exit = 1
  const minimumDelta = endMinimum - startMinimum
  if (minimumDelta > 0) {
    exit = Math.min(exit, (otherMaximum - startMinimum) / minimumDelta)
  } else if (minimumDelta < 0) {
    enter = Math.max(enter, (otherMaximum - startMinimum) / minimumDelta)
  } else if (startMinimum >= otherMaximum) {
    return null
  }

  const maximumDelta = endMaximum - startMaximum
  if (maximumDelta > 0) {
    enter = Math.max(enter, (otherMinimum - startMaximum) / maximumDelta)
  } else if (maximumDelta < 0) {
    exit = Math.min(exit, (otherMinimum - startMaximum) / maximumDelta)
  } else if (startMaximum <= otherMinimum) {
    return null
  }
  if (exit <= enter) return null
  return { enter, exit }
}

function pathOverlap(start: Edges, end: Edges, other: Edges): Interval | null {
  const x = axisOverlap(
    start.left,
    start.right,
    end.left,
    end.right,
    other.left,
    other.right
  )
  const y = axisOverlap(
    start.front,
    start.back,
    end.front,
    end.back,
    other.front,
    other.back
  )
  if (!x || !y) return null
  const enter = Math.max(x.enter, y.enter)
  const exit = Math.min(x.exit, y.exit)
  if (exit - enter <= EPSILON) return null
  return { enter, exit }
}

/** The first contact on the path, or the end when the path is clear. */
function collisionTime(start: Edges, end: Edges, others: Edges[]): number {
  let stop = 1
  for (const other of others) {
    if (overlaps(start, other)) {
      if (overlaps(end, other)) return 0
      continue
    }
    const interval = pathOverlap(start, end, other)
    if (!interval) continue
    stop = Math.min(stop, interval.enter)
    if (stop <= 0) return 0
  }
  return stop
}

function alongPath(start: Edges, end: Edges, time: number): Edges {
  return {
    left: start.left + (end.left - start.left) * time,
    right: start.right + (end.right - start.right) * time,
    front: start.front + (end.front - start.front) * time,
    back: start.back + (end.back - start.back) * time,
  }
}

function othersAt(stock: StockOutline, index: number): Edges[] {
  return (stock.cutouts ?? [])
    .filter((_, candidate) => candidate !== index)
    .map(edges)
}

/** The cutout after bringing one handle to the requested point. */
export function dragCutoutHandle(
  stock: StockOutline,
  index: number,
  handle: CutoutHandle,
  to: { x: number; y: number }
): StockCutout {
  const cut = cutAt(stock, index)
  if (!Number.isFinite(to.x) || !Number.isFinite(to.y)) return cut
  const start = edges(cut)
  const end = draggedEdges(stock, cut, handle, to)
  const stop = collisionTime(start, end, othersAt(stock, index))
  return roundedCutout(alongPath(start, end, stop))
}

/** The cutout after translating it by the requested offset. */
export function moveCutout(
  stock: StockOutline,
  index: number,
  by: { dx: number; dy: number }
): StockCutout {
  const cut = cutAt(stock, index)
  if (!Number.isFinite(by.dx) || !Number.isFinite(by.dy)) return cut
  const start = edges(cut)
  const end = movedEdges(stock, cut, by)
  const stop = collisionTime(start, end, othersAt(stock, index))
  const moved = roundedCutout(alongPath(start, end, stop))
  return {
    ...moved,
    width: toMicrometre(cut.width),
    depth: toMicrometre(cut.depth),
  }
}
