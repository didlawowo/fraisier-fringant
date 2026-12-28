import { components } from "./bed-cells"
import type { BedMosaic } from "./bed-photo"

/*
 * What of a piece of stock is its top. A bright piece lights the bed around and within it, and
 * the camera sees the piece's side as well as its top, so brightness alone does not tell them
 * apart; nor is a shiny top evenly bright. But a top's brightness changes little by little,
 * and falls at once at its edges: the photos are cut along those falls into even regions, and
 * the ones darker than the piece's main one are the bed or the piece's side.
 */

/** The step of log luminance, between cells side by side or one apart, that is an edge. */
const EDGE = 0.13
/** How much darker than the top, in log luminance, what lies beside it is not to be the top. */
const FALL = 0.25
/** How far across an edge, in mm, the two regions it separates are compared. */
const ACROSS = 4
/** The least length, in mm, of the edge between two regions for them to be compared. */
const SHARED = 6
/** The least area, in mm², of a region looked at. */
const REGION = 20

/** The regions `darkerRegions` looks in: the bed's cells, and how bright they are. */
export type LitCells = {
  readonly mosaic: BedMosaic
  /** The side of a cell, in mm. */
  readonly cell: number
  /** How much brighter than the bare bed each cell is, in log luminance (`bedLevels`). */
  readonly levels: Float32Array
}

/**
 * Per cell of the view, whether it is on an even region darker than the top of the piece of
 * stock `piece` is made of, within the piece's bounds: the bed beside it or showing through
 * it, or its side. Regions are compared only within one photo, as glare differs from one to
 * the next: what no photo shows beside the top is not told, and left out.
 */
export function darkerRegions(
  piece: Uint32Array,
  { mosaic, cell, levels }: LitCells
): Uint8Array {
  const { columns, rows, photo } = mosaic
  const darker = new Uint8Array(columns * rows)
  const smooth = new Uint8Array(columns * rows)
  let [left, right, back, front] = [columns, 0, rows, 0]
  for (const at of piece) {
    left = Math.min(left, at % columns)
    right = Math.max(right, at % columns)
    back = Math.min(back, Math.floor(at / columns))
    front = Math.max(front, Math.floor(at / columns))
  }
  const even = (at: number, beside: number) =>
    photo[beside] === photo[at] && Math.abs(levels[beside] - levels[at]) < EDGE
  // The outermost cells of the view have no neighbour to be compared with.
  for (let row = Math.max(back, 1); row <= Math.min(front, rows - 2); row++)
    for (
      let column = Math.max(left, 1);
      column <= Math.min(right, columns - 2);
      column++
    ) {
      const at = row * columns + column
      const flat =
        photo[at] >= 0 &&
        even(at - 1, at + 1) &&
        even(at - columns, at + columns)
      smooth[at] = flat ? 1 : 0
    }
  const region = new Int32Array(columns * rows).fill(-1)
  const regions = components(smooth, mosaic).filter(
    (cells) => cells.length * cell * cell >= REGION
  )
  regions.forEach((cells, index) => {
    for (const at of cells) region[at] = index
  })
  // A region lies within one photo: each photo has its own main one, holding most of the piece.
  const held = new Uint32Array(regions.length)
  for (const at of piece) if (region[at] >= 0) held[region[at]]++
  const mains = new Map<number, number>()
  regions.forEach((cells, index) => {
    const shownBy = photo[cells[0]]
    const most = mains.get(shownBy)
    if (held[index] > (most === undefined ? 0 : held[most]))
      mains.set(shownBy, index)
  })
  const reach = Math.round(ACROSS / cell)
  const steps = [1, -1, columns, -columns]
  regions.forEach((cells, index) => {
    const main = mains.get(photo[cells[0]])
    if (main === undefined || index === main) return
    const falls: number[] = []
    for (const at of cells)
      for (const step of steps) {
        const other = topAcross(at, step, main)
        if (other >= 0) falls.push(levels[other] - levels[at])
      }
    if (falls.length * cell < SHARED) return
    falls.sort((a, b) => a - b)
    if (falls[falls.length >> 1] < FALL) return
    for (const at of cells) darker[at] = 1
  })
  // The cells between a darker region and the edge of the top are too uneven to be in either.
  const reached = Array.from(darker.keys()).filter((at) => darker[at])
  for (const from of reached)
    for (const step of steps) {
      const at = from + step
      if (!within(at) || darker[at] || region[at] >= 0) continue
      if (photo[at] !== photo[from] || !fallsShort(at)) continue
      darker[at] = 1
      reached.push(at)
    }
  return darker

  function within(at: number) {
    const column = at % columns
    const row = Math.floor(at / columns)
    return column >= left && column <= right && row >= back && row <= front
  }

  /** Whether a cell is as much darker as a region (`FALL`) than the top nearest it. */
  function fallsShort(at: number) {
    const main = mains.get(photo[at])
    if (main === undefined) return false
    return steps.some((step) => {
      const other = topAcross(at, step, main)
      return other >= 0 && levels[other] - levels[at] >= FALL
    })
  }

  /** The first cell of the main region met from a region's edge, or -1. */
  function topAcross(from: number, step: number, main: number) {
    const own = region[from]
    for (let count = 1; count <= reach; count++) {
      const at = from + step * count
      if (at < 0 || at >= region.length || photo[at] !== photo[from]) return -1
      if (own >= 0 && region[at] === own) return -1
      if (region[at] === main) return at
    }
    return -1
  }
}
