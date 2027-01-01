import type { BedArea, PlanePoint } from "./bed-photo"
import {
  LEAST_NOTCH,
  NOTCH_GAP,
  around,
  overlap,
  pieceKey,
  sides as sizesOf,
} from "./bed-pieces"
import type { BedCutout, BedFindings, BedPiece, Box } from "./bed-pieces"

/**
 * The pieces of a bed's photo as the user corrects them on it: frames moved, resized, added or
 * removed. A frame is drawn on the bed's plane, where the photo is, and the piece it stands for is
 * brought back for its height as a found one is (`drawnPieces`).
 */

/** A frame on the photo, in bed millimetres. */
export type PhotoFrame = Box

/** What the user made of a piece. Only that is kept: all the rest still follows from the photo. */
export type PieceEdit = {
  /** Its frame on the photo; null while it is as found. An added piece always has one. */
  readonly frame: PhotoFrame | null
  /** The cut-outs drawn by hand on the photo, by their keys: those found, redrawn, and others. */
  readonly cuts: readonly {
    readonly key: string
    readonly frame: PhotoFrame
  }[]
  readonly removed: boolean
}

/** Which sides of a frame are pulled: −1 the left or front one, 1 the other, 0 neither. */
export type PulledSides = readonly [-1 | 0 | 1, -1 | 0 | 1]

/** The least side of a frame, in mm. */
export const LEAST_FRAME = 5

/** The rectangle a piece takes. */
export const frameOf = ({
  corner: [x, y],
  width,
  depth,
}: Pick<BedPiece, "corner" | "width" | "depth">): PhotoFrame => ({
  min: [x, y],
  max: [x + width, y + depth],
})

/** Where a cut-out of a piece is on the bed. */
export const cutFrameOf = (
  { corner: [x, y] }: Pick<BedPiece, "corner">,
  { cutout }: Pick<BedCutout, "cutout">
): PhotoFrame =>
  frameOf({
    corner: [x + cutout.x, y + cutout.y],
    width: cutout.width,
    depth: cutout.depth,
  })

/** A frame moved by a distance, kept within the photo. */
export function movedFrame(
  { min, max }: PhotoFrame,
  [dx, dy]: PlanePoint,
  area: BedArea
): PhotoFrame {
  const kept = (by: number, axis: 0 | 1) =>
    Math.max(
      area.min[axis] - min[axis],
      Math.min(area.max[axis] - max[axis], by)
    )
  const [x, y] = [kept(dx, 0), kept(dy, 1)]
  return { min: [min[0] + x, min[1] + y], max: [max[0] + x, max[1] + y] }
}

/** A frame with the pulled sides moved by a distance, kept within the photo and never turned inside out. */
export function pulledFrame(
  { min, max }: PhotoFrame,
  sides: PulledSides,
  by: PlanePoint,
  area: BedArea
): PhotoFrame {
  const along = (axis: 0 | 1): readonly [number, number] => {
    const [low, high] = [min[axis], max[axis]]
    if (sides[axis] < 0) {
      const pulled = Math.max(area.min[axis], low + by[axis])
      return [Math.min(high - LEAST_FRAME, pulled), high]
    }
    if (sides[axis] > 0) {
      const pulled = Math.min(area.max[axis], high + by[axis])
      return [low, Math.max(low + LEAST_FRAME, pulled)]
    }
    return [low, high]
  }
  const [[left, right], [front, back]] = [along(0), along(1)]
  return { min: [left, front], max: [right, back] }
}

/** Whether a cut-out drawn at `cut` still takes something out of the piece drawn at `piece`. */
export const isWithin = (piece: PhotoFrame, cut: PhotoFrame) =>
  Math.min(...sizesOf(overlap(piece, cut))) >= 1

/** A frame of a share of another's size, in its middle. */
export function middleFrame({ min, max }: PhotoFrame, share: number) {
  const along = (axis: 0 | 1) => {
    const middle = (min[axis] + max[axis]) / 2
    const half = Math.max(
      LEAST_FRAME / 2,
      ((max[axis] - min[axis]) * share) / 2
    )
    return [middle - half, middle + half] as const
  }
  const [[left, right], [front, back]] = [along(0), along(1)]
  return { min: [left, front], max: [right, back] } satisfies PhotoFrame
}

/**
 * Where what the photo shows at a frame is when it stands `top` above the bed: nearer the middle
 * of the picture that shows it, as it is nearer the camera.
 */
function atHeight(
  { camera, photos, view }: BedFindings,
  { min, max }: PhotoFrame,
  top: number
): PhotoFrame {
  const share = top / camera.position[2]
  const round = (value: number) => Math.round(value / view.cell) * view.cell
  const { columns, rows, photo } = view.mosaic
  const placed = ([x, y]: PlanePoint): PlanePoint => {
    if (!(share > 0 && share < 1)) return [round(x), round(y)]
    const column = Math.floor((x - view.area.min[0]) / view.cell)
    const row = Math.floor((view.area.max[1] - y) / view.cell)
    const at = (value: number, count: number) =>
      Math.max(0, Math.min(count - 1, value))
    const shownBy = photo[at(row, rows) * columns + at(column, columns)]
    const lenses = photos.map(({ spindleY }) => camera.position[1] + spindleY)
    const nearest = lenses.reduce(
      (best, lens) => (Math.abs(lens - y) < Math.abs(best - y) ? lens : best),
      Infinity
    )
    const lensY = shownBy < 0 ? nearest : (lenses.at(shownBy) ?? nearest)
    const lensX = camera.position[0]
    return [
      round(x + (lensX - x) * share),
      round(Number.isFinite(lensY) ? y + (lensY - y) * share : y),
    ]
  }
  return { min: placed(min), max: placed(max) }
}

/** A place taken out of a piece, before what is off the piece is left out. */
type Taken = Omit<BedCutout, "cutout"> & { readonly frame: PhotoFrame }

/** What is taken out of a piece at `piece`; nothing when it is off it. */
function cutoutIn(piece: PhotoFrame, { frame, ...taken }: Taken): BedCutout[] {
  const cut = overlap(piece, frame)
  const [width, depth] = sizesOf(cut)
  if (width <= 0 || depth <= 0) return []
  const x = cut.min[0] - piece.min[0]
  const y = cut.min[1] - piece.min[1]
  return [{ ...taken, cutout: { x, y, width, depth } }]
}

const areaOf = (frame: PhotoFrame) => {
  const [width, depth] = sizesOf(frame)
  return width * depth
}

/** The bed seen along a piece, missing from the one under it apart from that piece's own place. */
const besideKey = (index: number) => `beside-${index}`

/** A piece's place in the one under it where the photo shows only the bed seen along it. */
const overKey = (index: number) => `over-${index}`

/**
 * The keys a cut-out is left out or taken back with: that of a piece's place stands for its other
 * parts too, until they are cut-outs of their own among `cutouts`.
 */
export function cutoutKeys(key: string, cutouts: readonly BedCutout[]) {
  const index = /^piece-(\d+)$/.exec(key)?.[1]
  if (index === undefined) return [key]
  const parts = [besideKey(Number(index)), overKey(Number(index))]
  return [
    key,
    ...parts.filter((part) => !cutouts.some((cut) => cut.key === part)),
  ]
}

/** Whether a frame holds all of another one. */
const holds = (frame: PhotoFrame, inner: PhotoFrame) =>
  areaOf(around(frame, inner)) <= areaOf(frame) + 0.01

/** The place a piece takes in the one under it, with the gap around it. */
const placeIn = ({ min, max }: PhotoFrame): PhotoFrame => ({
  min: [min[0] - NOTCH_GAP, min[1] - NOTCH_GAP],
  max: [max[0] + NOTCH_GAP, max[1] + NOTCH_GAP],
})

const isNotch = (a: PhotoFrame, b: PhotoFrame) =>
  Math.min(...sizesOf(overlap(a, b))) >= LEAST_NOTCH

/**
 * The pieces as corrected, in the order of `edits`: those of `found` (`bedPieces` at `tops`)
 * first, then those added. A removed one stays in its place, and takes none in the others, where
 * the opening it lay in stays to be checked. As soon as one of two pieces is redrawn, the place one
 * takes in the other follows from where both are: in the one it was found in, or else in the larger.
 * `seen` is the pieces where the photo shows them: which piece is cut out, and the cut-outs' keys,
 * are told there, so that they stay those the user sees whatever the heights.
 */
export function drawnPieces(
  findings: BedFindings,
  found: readonly BedPiece[],
  edits: readonly PieceEdit[],
  tops: readonly number[],
  seen: readonly BedPiece[] = found
): BedPiece[] {
  const frames = edits.map(({ frame }, index) =>
    frame ? atHeight(findings, frame, tops[index] ?? 0) : frameOf(found[index])
  )
  const shown = edits.map(({ frame }, index) => frame ?? frameOf(seen[index]))
  const cutFor = (pieces: readonly BedPiece[], index: number, other: number) =>
    pieces.at(index)?.cutouts.find(({ key }) => key === pieceKey(other))
  /** Whether the first of two pieces is the one cut out for the other. */
  const givesWay = (index: number, other: number) => {
    if (cutFor(seen, index, other)) return true
    if (cutFor(seen, other, index)) return false
    const [own, others] = [areaOf(shown[index]), areaOf(shown[other])]
    return own === others ? index < other : own > others
  }
  /** What a piece takes out of another one. */
  const placeOf = (index: number, other: number): Taken[] => {
    const key = pieceKey(other)
    const first = cutFor(found, index, other)
    const asFound = !edits[index].frame && !edits[other].frame
    if (edits[other].removed || asFound) {
      if (!first) return []
      const frame = cutFrameOf(found[index], first)
      return [
        { ...first, frame, ...(edits[other].removed && { doubtful: true }) },
      ]
    }
    const isCut =
      givesWay(index, other) && isNotch(frames[index], frames[other])
    const place: Taken = {
      key,
      frame: placeIn(frames[other]),
      doubtful: true,
    }
    const beside = first?.beside
    if (!beside) return isCut ? [place] : []
    const isShownCut =
      givesWay(index, other) && isNotch(shown[index], shown[other])
    // Only the bed seen along that piece shows on the photo: it keeps the name it was found with.
    if (!isShownCut)
      return [
        { key, frame: beside, doubtful: true },
        ...(isCut ? [{ ...place, key: overKey(other) }] : []),
      ]
    const shownBeside = cutFor(seen, index, other)?.beside ?? beside
    const shownPlace = overlap(placeIn(shown[other]), shown[index])
    // One holding the other is one opening; any other two would take material between them.
    if (holds(shownBeside, shownPlace) || holds(shownPlace, shownBeside))
      return [
        {
          key,
          frame: isCut
            ? around(overlap(place.frame, frames[index]), beside)
            : beside,
          doubtful: true,
        },
      ]
    return [
      ...(isCut ? [place] : []),
      { key: besideKey(other), frame: beside, doubtful: true },
    ]
  }
  return edits.map(({ frame: redrawn, cuts }, index): BedPiece => {
    const frame = frames[index]
    const first = found.at(index)
    const places = new Set(edits.map((_, other) => pieceKey(other)))
    const taken: Taken[] = [
      ...(first?.cutouts ?? [])
        .filter(({ key }) => !places.has(key))
        .map((cut) => ({ ...cut, frame: cutFrameOf(found[index], cut) })),
      ...edits.flatMap((_, other) =>
        other === index ? [] : placeOf(index, other)
      ),
    ]
    const byHand = new Map(
      cuts.map((cut): [string, Taken] => [
        cut.key,
        {
          key: cut.key,
          frame: atHeight(findings, cut.frame, tops[index] ?? 0),
        },
      ])
    )
    const all = new Map([
      ...taken.map((entry) => [entry.key, entry] as const),
      ...byHand,
    ])
    // Those found keep their rank, which their names follow from.
    const order = first?.cutouts.map(({ key }) => key) ?? []
    const rank = ({ key }: Taken) =>
      order.includes(key) ? order.indexOf(key) : order.length
    const cutouts = [...all.values()]
      .sort((a, b) => rank(a) - rank(b))
      .flatMap((entry) => cutoutIn(frame, entry))
    if (first && !redrawn) return { ...first, cutouts }
    const [width, depth] = sizesOf(frame)
    return {
      corner: frame.min,
      width,
      depth,
      square: first?.square ?? true,
      // A frame cannot be pulled past the photo either.
      cropped: first?.cropped ?? false,
      doubtful: false,
      cutouts,
    }
  })
}
