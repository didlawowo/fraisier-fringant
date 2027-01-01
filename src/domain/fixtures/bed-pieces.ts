import type { StockCutout } from "../stock/stock"
import { components } from "./bed-cells"
import type { Grid } from "./bed-cells"
import {
  bedLevels,
  boundingSides,
  closed,
  objectRectangle,
  opened,
} from "./bed-objects"
import type { BedObject, BedView, FootprintSize } from "./bed-objects"
import type { BedHole } from "./bed-heads"
import { parallax } from "./bed-parallax"
import { bedMosaic } from "./bed-photo"
import type { BedPhoto, PhotoPixels, PlanePoint } from "./bed-photo"
import { darkerRegions } from "./bed-tops"
import type { LitCells } from "./bed-tops"
import { clampFootprints } from "./clamp-matching"
import type { ClampMatch } from "./clamp-matching"
import { fixtureInstance } from "./definitions"
import type { FixtureDefinition, FixtureInstance } from "./definitions"
import type { MachineCamera } from "./fixture-kit"

/*
 * What the bed's photo proposes to put on plates: the pieces of stock with a size of their own,
 * the material missing from them, and the slotted clamps. All of it is read off the photo, to
 * within a few millimetres: a place to start probing from, never a measurement.
 */

/** What is found on the bed, and what looks at it. */
export type BedFindings = {
  readonly camera: MachineCamera
  readonly photos: readonly BedPhoto[]
  readonly view: BedView
  readonly objects: readonly BedObject[]
  /** The openings of each piece of stock among the objects (`pieceOpenings`). */
  readonly openings: readonly (readonly BedOpening[])[]
  readonly clamps: readonly ClampMatch[]
  /** For each piece of stock, whether it may be a reflection (`flatStrips`). */
  readonly strips?: readonly boolean[]
  /** The bed's holes, and what the photos show over each (`bedHoles`). */
  readonly holes?: readonly BedHole[]
}

/** Bare bed seen within a piece of stock. */
export type BedOpening = BedObject & {
  /** Which other piece of stock it lies along: the two together are one cut-out. */
  readonly beside?: number
  /** Whether a side of it is less than sure: glare, or something hiding it. */
  readonly doubtful?: boolean
}

/** The least opening proposed, in mm²: a smaller one is a mark, a screw hole or glare. */
const OPENING_AREA = 100
/** Bridges narrower than twice this, in mm, are cut between dark patches of a piece. */
const OPENING_SPECK = 1.5
/**
 * How bright, in log luminance above the bare bed, the bed a piece lights may be. What is
 * brighter within a piece is not told from something lying there, and is no opening.
 */
const LIT_BED = 0.55
/** How near a piece's bounds, in mm, a dark patch is its side or beside it, and no opening. */
const OPENING_EDGE = 2
/** The gap, in mm, closed between the parts of an opening two photos show. */
const SEAM = 0.5
/** The share of its rectangle an opening fills: less goes around something within it. */
const OPENING_FILL = 0.6
/**
 * The share of a piece one photo must show, brighter than the bed, to be asked where the bed is:
 * of a corner of it a dark reflection may be all there is, and a dark piece looks like the bed.
 */
const MOST = 0.5
/** The radius, in mm, a piece's cells must fill once the clamps are taken off: less is a clamp's rim. */
const CLAMP_RIM = 5
/** The least width, in mm, of a piece's part covered by another one to be a cut-out of it. */
export const LEAST_NOTCH = 5
/** How much wider, in mm, that cut-out is than the other piece: the two do not touch. */
export const NOTCH_GAP = 1

/** The share of an opening each photo of it must show the bed in, for the opening to be sure. */
const AGREED = 0.9

const isStock = ({ kind }: BedObject) => kind === "stock"

/** Whether a group of cells fills enough of its rectangle (`OPENING_FILL`) to be cut out as one. */
function fillsBox(group: Uint32Array, columns: number) {
  let [left, right, top, bottom] = [Infinity, 0, Infinity, 0]
  for (const at of group) {
    left = Math.min(left, at % columns)
    right = Math.max(right, at % columns)
    top = Math.min(top, Math.floor(at / columns))
    bottom = Math.max(bottom, Math.floor(at / columns))
  }
  const box = (right - left + 1) * (bottom - top + 1)
  return group.length >= box * OPENING_FILL
}

/** A rectangle of cells: its first and last columns and rows. */
type CellBox = {
  readonly left: number
  readonly right: number
  readonly top: number
  readonly bottom: number
}

function cellBox(cells: Iterable<number>, columns: number): CellBox {
  let [left, right, top, bottom] = [Infinity, -1, Infinity, -1]
  for (const at of cells) {
    left = Math.min(left, at % columns)
    right = Math.max(right, at % columns)
    top = Math.min(top, Math.floor(at / columns))
    bottom = Math.max(bottom, Math.floor(at / columns))
  }
  return { left, right, top, bottom }
}

const isIn = (
  { left, right, top, bottom }: CellBox,
  at: number,
  { columns }: Grid
) => {
  const [column, row] = [at % columns, Math.floor(at / columns)]
  return column >= left && column <= right && row >= top && row <= bottom
}

/** How far around half a box is: what it gains when a side moves out. */
const lengthOf = ({ left, right, top, bottom }: CellBox) =>
  right - left + bottom - top

/** The cells of a box, row by row. */
function cellsIn({ left, right, top, bottom }: CellBox, columns: number) {
  const cells: number[] = []
  for (let row = top; row <= bottom; row++)
    for (let column = left; column <= right; column++)
      cells.push(row * columns + column)
  return cells
}

const BARE = 1
const HIDDEN = 2

/**
 * A box with each side moved out, one line of cells at a time, for as long as that line shows
 * the bed: more of it than not, and no stretch of material as wide as `stretch` cells. What is
 * hidden tells neither. `kinds` is `BARE`, `HIDDEN` or 0, the material, for each cell.
 */
function grownOver(
  kinds: Uint8Array,
  { columns, rows }: Grid,
  from: CellBox,
  stretch: number
): CellBox {
  const showsBed = (line: CellBox) => {
    let [bare, material, run] = [0, 0, 0]
    for (const at of cellsIn(line, columns)) {
      if (kinds[at] === BARE) bare++
      if (kinds[at] === 0) material++
      if (kinds[at] === BARE) run = 0
      if (kinds[at] === 0) run++
      if (run >= stretch) return false
    }
    return bare > material
  }
  let box = from
  for (;;) {
    const { left, right, top, bottom } = box
    const next = [
      {
        side: { left: left - 1 },
        line: { ...box, left: left - 1, right: left - 1 },
      },
      {
        side: { right: right + 1 },
        line: { ...box, left: right + 1, right: right + 1 },
      },
      {
        side: { top: top - 1 },
        line: { ...box, top: top - 1, bottom: top - 1 },
      },
      {
        side: { bottom: bottom + 1 },
        line: { ...box, top: bottom + 1, bottom: bottom + 1 },
      },
    ].find(
      ({ line }) =>
        line.left >= 0 &&
        line.top >= 0 &&
        line.right < columns &&
        line.bottom < rows &&
        showsBed(line)
    )
    if (!next) return box
    box = { ...box, ...next.side }
  }
}

/** Each photo on its own over the same cells, for `pieceOpenings`: what it shows of the bed. */
export function photosApart(
  camera: MachineCamera,
  photos: readonly BedPhoto[],
  pictures: readonly PhotoPixels[],
  { area, cell }: BedView
): LitCells[] {
  return photos.flatMap((photo, index) => {
    const mosaic = bedMosaic(camera, [photo], area, cell)
    const view = { mosaic, area, cell }
    const levels = bedLevels(camera, [photo], [pictures[index]], view)
    return levels ? [{ mosaic, cell, levels }] : []
  })
}

/**
 * The openings of each piece of stock among `objects`, in their order: patches within its
 * bounds that are darker than its top on the other side of an edge (`darkerRegions`) and nearly
 * as dark as the bed (`LIT_BED`), clamps and other pieces left out. A dark
 * mark on a piece looks the same, and a pocket whose floor is as bright as its top is not seen.
 *
 * `apart` is each photo on its own. Glare is where the camera sees a lamp mirrored, so it is
 * elsewhere on the bed in the next photo, while a cut-out stays: an opening goes on over it as
 * far as a photo showing most of the piece is dark there and none shows the top. So does the
 * place another piece takes. Glare as bright as the top stops it: too small is the safe side.
 */
export function pieceOpenings(
  objects: readonly BedObject[],
  clamps: readonly ClampMatch[],
  lit: LitCells,
  apart: readonly LitCells[] = []
): BedOpening[][] {
  const { mosaic, cell, levels } = lit
  const { columns, rows } = mosaic
  const clamped = clampFootprints(mosaic, clamps, cell)
  const pieces = objects.filter(isStock)
  const owner = new Int16Array(columns * rows).fill(-1)
  pieces.forEach(({ cells }, piece) => {
    for (const index of cells) owner[index] = piece
  })
  return pieces.map(({ cells }, piece): BedOpening[] => {
    const darker = darkerRegions(cells, lit)
    // A clamp may look like the piece it holds, past the piece's own edge.
    const bounds = cellBox(
      cells.filter((index) => !clamped[index]),
      columns
    )
    const { left, right, top, bottom } = bounds
    if (left > right) return []
    const grid = { columns: right - left + 1, rows: bottom - top + 1 }
    const indexes = Uint32Array.from(cellsIn(bounds, columns))
    const mask = Uint8Array.from(indexes, (index) => {
      const others = owner[index] >= 0 && owner[index] !== piece
      const bare = darker[index] && levels[index] < LIT_BED
      return bare && !others && !clamped[index] ? 1 : 0
    })
    const margin = Math.round(OPENING_EDGE / cell)
    const onEdge = (at: number) => {
      const column = at % grid.columns
      const row = Math.floor(at / grid.columns)
      return (
        Math.min(column, grid.columns - 1 - column) < margin ||
        Math.min(row, grid.rows - 1 - row) < margin
      )
    }
    const mosaicTop = (index: number) =>
      mosaic.photo[index] >= 0 && !darker[index] && levels[index] >= LIT_BED
    const telling = apart.flatMap((view) => {
      const seen = cells.filter((index) => view.mosaic.photo[index] >= 0)
      const bright = seen.filter((index) => view.levels[index] >= LIT_BED)
      const tells =
        seen.length >= cells.length * MOST &&
        bright.length >= seen.length * MOST
      if (!tells) return []
      const below = darkerRegions(cells, view)
      return [
        {
          shows: (index: number) => view.mosaic.photo[index] >= 0,
          dark: (index: number) =>
            view.mosaic.photo[index] >= 0 && view.levels[index] < LIT_BED,
          bed: (index: number) => below[index] && view.levels[index] < LIT_BED,
          top: (index: number) =>
            !below[index] && view.levels[index] >= LIT_BED,
        },
      ]
    })
    /** Where the mosaic or a photo shows the top, but for lines too thin to be a part of it. */
    const clearTop = new Uint8Array(indexes.length)
    for (const isTop of [mosaicTop, ...telling.map((view) => view.top)]) {
      const shown = Uint8Array.from(indexes, (index) => (isTop(index) ? 1 : 0))
      opened(shown, grid, OPENING_SPECK / cell).forEach((on, at) => {
        if (on) clearTop[at] = 1
      })
    }
    const kinds = Uint8Array.from(indexes, (index, at) => {
      const others = owner[index] >= 0 && owner[index] !== piece
      if (others || clamped[index] || mosaic.photo[index] < 0) return HIDDEN
      if (mask[at]) return BARE
      // Only glare is cleared, never what looks like the top: from another place, a photo sees
      // the bed where this one sees a raised edge.
      const cleared = telling.some(({ dark }) => dark(index)) && !clearTop[at]
      return cleared ? BARE : 0
    })
    const grown = (box: CellBox) =>
      grownOver(kinds, grid, box, LEAST_NOTCH / cell)
    const bareIn = (box: CellBox) =>
      cellsIn(box, grid.columns).filter((at) => kinds[at] === BARE)
    const openingOf = (
      group: Iterable<number>,
      rest: Omit<BedOpening, keyof BedObject>
    ): BedOpening => ({
      kind: "stock",
      cells: Uint32Array.from(group, (at) => indexes[at]),
      ...rest,
    })
    /** Glare on the bed that no photo cleared: darker than the top, too light for the bed. */
    const glare = opened(
      Uint8Array.from(indexes, (index, at) =>
        darker[index] && !clamped[index] && kinds[at] === 0 ? 1 : 0
      ),
      grid,
      OPENING_SPECK / cell
    )
    /** Whether two photos show the box, with no glare in or along it and nothing over a side. */
    const isSure = (box: CellBox) => {
      const inBox = cellsIn(box, grid.columns)
      const showing = telling.filter((view) =>
        inBox.every((at) => view.shows(indexes[at]))
      )
      const agree = showing.every((view) => {
        const bed = inBox.filter((at) => view.bed(indexes[at]))
        return bed.length >= inBox.length * AGREED
      })
      if (showing.length < 2 || !agree) return false
      const around: CellBox = {
        left: Math.max(0, box.left - margin),
        right: Math.min(grid.columns - 1, box.right + margin),
        top: Math.max(0, box.top - margin),
        bottom: Math.min(grid.rows - 1, box.bottom + margin),
      }
      const near = cellsIn(around, grid.columns)
      const hidden = near.filter((at) => kinds[at] === HIDDEN).length
      const disputed = near.filter(
        (at) => kinds[at] === 0 && telling.some(({ bed }) => bed(indexes[at]))
      ).length
      return (
        !near.some((at) => glare[at]) &&
        hidden * cell < LEAST_NOTCH &&
        disputed * cell < LEAST_NOTCH
      )
    }
    // Regions stop where two photos meet: an opening both show is one.
    const joined = closed(mask, grid, SEAM / cell)
    const groups = components(
      opened(joined, grid, OPENING_SPECK / cell),
      grid
    ).filter(
      (group) =>
        group.length * cell * cell >= OPENING_AREA &&
        !group.some(onEdge) &&
        fillsBox(group, grid.columns)
    )
    /** Where another piece takes most of its own rectangle, with the bed seen beside it. */
    const notches = new Map<number, CellBox>()
    pieces.forEach((_, beside) => {
      if (beside === piece) return
      const inside = Array.from(indexes.keys()).filter(
        (at) => owner[indexes[at]] === beside && !clamped[indexes[at]]
      )
      if (!inside.length) return
      const box = cellBox(inside, grid.columns)
      const own = cellsIn(box, grid.columns).filter(
        (at) => owner[indexes[at]] === piece
      )
      const [width, depth] = [box.right - box.left, box.bottom - box.top]
      if (Math.min(width, depth) * cell < LEAST_NOTCH) return
      if (own.length >= inside.length) return
      const wide = grown(box)
      if (groups.some((group) => group.some((at) => isIn(wide, at, grid))))
        notches.set(beside, wide)
    })
    const found: { box: CellBox; opening: BedOpening }[] = []
    /** The share of cells already in an opening found. */
    const known = (group: Uint32Array) =>
      group.filter((at) => found.some(({ box }) => isIn(box, at, grid)))
        .length / group.length
    pieces.forEach((_, beside) => {
      const box = notches.get(beside)
      if (!box) return
      const bare = bareIn(box)
      // What the other piece hides of the edge under it is not seen.
      if (bare.length)
        found.push({
          box,
          opening: openingOf(bare, { beside, doubtful: true }),
        })
    })
    for (const group of [...groups].sort((a, b) => b.length - a.length)) {
      if (known(group) > OPENING_FILL) continue
      const seen = cellBox(group, grid.columns)
      const box = grown(seen)
      const moved = lengthOf(box) - lengthOf(seen) > margin
      found.push({
        box,
        opening: openingOf(new Set([...group, ...bareIn(box)]), {
          doubtful: moved || !isSure(box),
        }),
      })
    }
    return found.map(({ opening }) => opening)
  })
}

/**
 * For each piece of stock among `objects`, whether it is a strip no wider than two of `clamps`
 * side by side that shows no thickness. A top above the bed moves from one photo to the next
 * (`parallax`); light on the bed, or between two pieces, is as narrow and does not move so.
 * A real strip too dark or too shiny for its edges to be followed is doubtful as well.
 */
export function flatStrips(
  camera: MachineCamera,
  photos: readonly BedPhoto[],
  pictures: readonly PhotoPixels[],
  { mosaic, area, cell }: BedView,
  pixels: Uint8ClampedArray,
  objects: readonly BedObject[],
  clamps: readonly FootprintSize[]
): boolean[] {
  const widest = Math.max(0, ...clamps.map(({ width }) => width))
  const heightOf = parallax(camera, photos, pictures)
  return objects.filter(isStock).map(({ cells }) => {
    const { left, right, top, bottom } = cellBox(cells, mosaic.columns)
    const [width, depth] = [right + 1 - left, bottom + 1 - top]
    if (Math.min(width, depth) * cell > 2 * widest) return false
    const colour = [0, 1, 2].map((channel) => {
      const values = Array.from(cells, (at) => pixels[at * 4 + channel])
      return values.sort((a, b) => a - b)[values.length >> 1]
    })
    const height = heightOf(
      {
        min: [area.min[0] + left * cell, area.max[1] - (bottom + 1) * cell],
        max: [area.min[0] + (right + 1) * cell, area.max[1] - top * cell],
      },
      colour
    )
    // The lower end of what the height may be: at 0, it may lie flat on the bed.
    return !height || height[0] <= 0
  })
}

/** Material missing from a piece; `key` names it whatever thickness the piece is given. */
export type BedCutout = {
  readonly key: string
  readonly cutout: StockCutout
  /** Whether the photos are not enough to be sure of its sides. */
  readonly doubtful?: boolean
  /** The bed seen beside the piece that takes this place: missing wherever that piece is. */
  readonly beside?: Box
}

/** A piece of stock the photo proposes, in bed millimetres. */
export type BedPiece = {
  /** Its front-left corner. */
  readonly corner: PlanePoint
  readonly width: number
  readonly depth: number
  /** Whether it lies along the bed's axes, as a plate's stock does. */
  readonly square: boolean
  /** Whether the photos end on it, so that it may be longer than it is seen. */
  readonly cropped: boolean
  /** Whether it may be nothing: a narrow strip the photos show no thickness of. */
  readonly doubtful?: boolean
  /** Its openings, then where another piece takes its place: through-cutouts of its stock. */
  readonly cutouts: readonly BedCutout[]
}

/** The key of the cut-out a piece makes in the ones it lies in the place of. */
export const pieceKey = (index: number) => `piece-${index}`

/** The cut-outs only a doubtful piece is the reason for: taken alone, they would remove material. */
export const doubtfulPieceCutouts = (pieces: readonly BedPiece[]): string[] =>
  pieces.flatMap(({ doubtful }, index) => (doubtful ? [pieceKey(index)] : []))

/** A rectangle of the bed, in its millimetres. */
export type Box = { readonly min: PlanePoint; readonly max: PlanePoint }

export const overlap = (a: Box, b: Box): Box => ({
  min: [Math.max(a.min[0], b.min[0]), Math.max(a.min[1], b.min[1])],
  max: [Math.min(a.max[0], b.max[0]), Math.min(a.max[1], b.max[1])],
})

export const around = (a: Box, b: Box): Box => ({
  min: [Math.min(a.min[0], b.min[0]), Math.min(a.min[1], b.min[1])],
  max: [Math.max(a.max[0], b.max[0]), Math.max(a.max[1], b.max[1])],
})

export const sides = ({ min, max }: Box) =>
  [max[0] - min[0], max[1] - min[1]] as const

/** Whether an object reaches the photos' edge, or a part of the bed no photo shows. */
function isCropped({ cells }: BedObject, { mosaic }: BedView) {
  const { columns, rows, photo } = mosaic
  return cells.some((cell) => {
    const column = cell % columns
    const row = Math.floor(cell / columns)
    if (column < 1 || row < 1 || column >= columns - 1 || row >= rows - 1)
      return true
    return [cell - 1, cell + 1, cell - columns, cell + columns].some(
      (beside) => photo[beside] < 0
    )
  })
}

/**
 * The pieces of stock among `objects` as the clamps hold them, in their order: `stock` without
 * the clamps' footprints, as a clamp may look like the piece it holds, and `whole` with what a
 * clamp or another piece hides within its reach. Hidden is not missing: a rectangle's edge is
 * moved in where little of it is filled, which a clamp over it, more so one lying askew, would do.
 */
export function heldStock(
  objects: readonly BedObject[],
  clamps: readonly ClampMatch[],
  view: BedView
): { readonly stock: BedObject[]; readonly whole: BedObject[] } {
  const { mosaic, cell: size } = view
  const { columns } = mosaic
  const clamped = clampFootprints(mosaic, clamps, size)
  const stock = objects.filter(isStock).map((object): BedObject => {
    if (!clamps.length) return object
    const mask = new Uint8Array(clamped.length)
    for (const cell of object.cells) mask[cell] = clamped[cell] ? 0 : 1
    const kept = opened(mask, mosaic, CLAMP_RIM / size)
    const cells = object.cells.filter((cell) => kept[cell])
    return cells.length ? { ...object, cells } : object
  })
  const hiding = Uint8Array.from(clamped, (on) => (on ? 1 : 0))
  for (const { cells } of stock) for (const cell of cells) hiding[cell] = 1
  const whole = stock.map((object): BedObject => {
    const cells = new Set(object.cells)
    let [left, right, top, bottom] = [Infinity, 0, Infinity, 0]
    for (const cell of object.cells) {
      left = Math.min(left, cell % columns)
      right = Math.max(right, cell % columns)
      top = Math.min(top, Math.floor(cell / columns))
      bottom = Math.max(bottom, Math.floor(cell / columns))
    }
    for (let row = top; row <= bottom; row++)
      for (let column = left; column <= right; column++)
        if (hiding[row * columns + column]) cells.add(row * columns + column)
    return { ...object, cells: Uint32Array.from(cells) }
  })
  return { stock, whole }
}

/**
 * The pieces of stock found on the bed, in their order among its objects. `tops` is how high
 * each one's top stands above the bed's plane: the photo shows a top farther from the camera
 * than it is, so a piece's place and size follow from it. Lengths are rounded to the view's
 * cells, as finer ones would not be the photo's. Where two pieces' rectangles share a place, the
 * one that shows least there has a cut-out for the other. What clamps hide is
 * told by `heldStock`.
 */
export function bedPieces(
  { camera, photos, view, objects, openings, clamps, strips }: BedFindings,
  tops: readonly number[]
): BedPiece[] {
  const round = (value: number) => Math.round(value / view.cell) * view.cell
  const boxOf = (object: BedObject, top: number) => {
    const rectangle = objectRectangle(camera, photos, view, object, top)
    const { alongX, alongY, square } = boundingSides(rectangle)
    const [x, y] = rectangle.centre
    const min: PlanePoint = [round(x - alongX / 2), round(y - alongY / 2)]
    const max: PlanePoint = [round(x + alongX / 2), round(y + alongY / 2)]
    return { min, max, square }
  }
  const { stock, whole } = heldStock(objects, clamps, view)
  const boxes = whole.map((object, index) => boxOf(object, tops[index] ?? 0))
  /** How many of a piece's cells the photos show in a box. */
  const shown = ({ cells }: BedObject, { min, max }: Box) =>
    cells.reduce((count, cell) => {
      const { columns } = view.mosaic
      const x = view.area.min[0] + ((cell % columns) + 0.5) * view.cell
      const y =
        view.area.max[1] - (Math.floor(cell / columns) + 0.5) * view.cell
      const inside = x > min[0] && x < max[0] && y > min[1] && y < max[1]
      return inside ? count + 1 : count
    }, 0)
  return stock.map((object, index) => {
    const box = boxes[index]
    const [width, depth] = sides(box)
    const own = openings.at(index) ?? []
    const seenBox = (opening: BedOpening) => boxOf(opening, tops[index] ?? 0)
    const taken = boxes.flatMap((other, at) => {
      if (at === index) return []
      const shared = overlap(box, other)
      if (Math.min(...sides(shared)) < LEAST_NOTCH) return []
      if (shown(object, shared) >= shown(stock[at], shared)) return []
      const { min, max } = other
      const cut: Box = {
        min: [min[0] - NOTCH_GAP, min[1] - NOTCH_GAP],
        max: [max[0] + NOTCH_GAP, max[1] + NOTCH_GAP],
      }
      // The bed seen beside that piece is missing from this one too.
      const beside = own.find((opening) => opening.beside === at)
      const wide = beside ? around(cut, seenBox(beside)) : cut
      return [
        {
          key: pieceKey(at),
          cut: overlap(box, wide),
          doubtful: true,
          beside: beside && seenBox(beside),
        },
      ]
    })
    const taking = new Set(taken.map(({ key }) => key))
    const cutouts = [
      ...own.flatMap((opening, at) => {
        const { beside } = opening
        // Whether the two pieces' rectangles meet depends on their thickness: the key does not.
        const key = beside === undefined ? `opening-${at}` : pieceKey(beside)
        if (taking.has(key)) return []
        const seen = seenBox(opening)
        return [
          {
            key,
            cut: overlap(box, seen),
            doubtful: !!opening.doubtful,
            beside: beside === undefined ? undefined : seen,
          },
        ]
      }),
      ...taken,
    ].flatMap(({ key, cut, doubtful, beside }): BedCutout[] => {
      const [cutWidth, cutDepth] = sides(cut)
      if (cutWidth <= 0 || cutDepth <= 0) return []
      return [
        {
          key,
          doubtful,
          ...(beside && { beside }),
          cutout: {
            x: cut.min[0] - box.min[0],
            y: cut.min[1] - box.min[1],
            width: cutWidth,
            depth: cutDepth,
          },
        },
      ]
    })
    return {
      corner: box.min,
      width,
      depth,
      square: box.square,
      cropped: isCropped(object, view),
      doubtful: strips?.at(index) ?? false,
      cutouts,
    }
  })
}

/** A clamp found on the bed: the fixture it is, and where the photo shows it. */
export type BedClamp = {
  readonly fixture: FixtureInstance
  readonly match: ClampMatch
}

/**
 * The slotted clamps found on the bed as fixtures of `definitions`, resting on the bed: each
 * where its footprint is, brought back for its height as stock is. The photo does not tell a
 * clamp's two ends apart, so it may be half a turn off. A clamp whose definition is not among
 * them is left out.
 */
export function bedClamps(
  { camera, photos, view, clamps }: BedFindings,
  definitions: readonly FixtureDefinition[]
): BedClamp[] {
  const round = (value: number) => Math.round(value / view.cell) * view.cell
  return clamps.flatMap((match): BedClamp[] => {
    const { fixtureId, x, y, cos, sin } = match
    const definition = definitions.find(({ id }) => id === fixtureId)
    if (!definition?.model) return []
    const { min, max } = definition.model.bounds
    const seenX = view.area.min[0] + (x + 0.5) * view.cell
    const seenY = view.area.max[1] - (y + 0.5) * view.cell
    // No photo shows the middle of a clamp at a picture's edge: it stays where it was seen.
    const shownBy = view.mosaic.photo[y * view.mosaic.columns + x]
    const photo = shownBy < 0 ? undefined : photos.at(shownBy)
    const share = photo ? max[2] / camera.position[2] : 0
    const lensY = camera.position[1] + (photo?.spindleY ?? 0)
    const middleX = seenX + (camera.position[0] - seenX) * share
    const middleY = seenY + (lensY - seenY) * share
    // The picture's rows run toward the front, so its angles turn the other way on the bed.
    const angle = Math.atan2(-sin, cos)
    const [offX, offY] = [(min[0] + max[0]) / 2, (min[1] + max[1]) / 2]
    const originX = middleX - offX * Math.cos(angle) + offY * Math.sin(angle)
    const originY = middleY - offX * Math.sin(angle) - offY * Math.cos(angle)
    return [
      {
        match,
        fixture: {
          ...fixtureInstance(definition),
          fromPhoto: true,
          position: [
            round(originX),
            round(originY),
            definition.defaultPosition[2],
          ],
          rotation: [0, 0, Math.round((angle * 180) / Math.PI) + 0],
        },
      },
    ]
  })
}

/** A clamp turned end for end where it lies: its other end is the one the photo cannot tell. */
export function endForEnd(clamp: FixtureInstance): FixtureInstance {
  const bounds = clamp.definition.model?.bounds
  if (!bounds) return clamp
  const { min, max } = bounds
  const [x, y, z] = clamp.position
  const [rx, ry, rz] = clamp.rotation
  const angle = (rz * Math.PI) / 180
  // The footprint's middle stays, so the origin goes to the other side of it.
  const [offX, offY] = [min[0] + max[0], min[1] + max[1]]
  return {
    ...clamp,
    position: [
      x + offX * Math.cos(angle) - offY * Math.sin(angle),
      y + offX * Math.sin(angle) + offY * Math.cos(angle),
      z,
    ],
    rotation: [rx, ry, rz > 0 ? rz - 180 : rz + 180],
  }
}
