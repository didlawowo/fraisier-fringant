import type { BedArea, PlanePoint } from "./bed-photo"
import { NOTCH_GAP, pieceKey } from "./bed-pieces"
import type { BedCutout, BedFindings, BedPiece } from "./bed-pieces"

/**
 * The pieces of a bed's photo as the user corrects them on it: frames moved, resized, added or
 * removed. A frame is drawn on the bed's plane, where the photo is, and the piece it stands for is
 * brought back for its height as a found one is (`drawnPieces`).
 */

/** A frame on the photo, in bed millimetres. */
export type PhotoFrame = { readonly min: PlanePoint; readonly max: PlanePoint }

/** A cut-out's frame; one the user drew stays where it is when the piece taking its place moves. */
export type DrawnCut = {
  readonly key: string
  readonly frame: PhotoFrame
  readonly doubtful?: boolean
  readonly byHand?: boolean
}

export type DrawnPiece = {
  readonly frame: PhotoFrame
  readonly cuts: readonly DrawnCut[]
  readonly square: boolean
}

/** What the user made of a piece: `drawn` is null while it is as found. */
export type PieceEdit = {
  readonly drawn: DrawnPiece | null
  readonly removed: boolean
}

/** Which sides of a frame are pulled: −1 the left or front one, 1 the other, 0 neither. */
export type PulledSides = readonly [-1 | 0 | 1, -1 | 0 | 1]

/** The least side of a frame, in mm. */
export const LEAST_FRAME = 5

const frameOf = ({
  corner: [x, y],
  width,
  depth,
}: Pick<BedPiece, "corner" | "width" | "depth">): PhotoFrame => ({
  min: [x, y],
  max: [x + width, y + depth],
})

/** A found piece, as the photo shows it, ready to be corrected. */
export function drawnFrom(seen: BedPiece): DrawnPiece {
  const frame = frameOf(seen)
  return {
    frame,
    square: seen.square,
    cuts: seen.cutouts.map(({ key, cutout, doubtful }) => ({
      key,
      doubtful,
      frame: frameOf({
        corner: [frame.min[0] + cutout.x, frame.min[1] + cutout.y],
        width: cutout.width,
        depth: cutout.depth,
      }),
    })),
  }
}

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

/** What a frame takes out of a piece's, or null when it is off it. */
function cutWithin(piece: PhotoFrame, { min, max }: PhotoFrame) {
  const [left, front] = [0, 1].map((axis) =>
    Math.max(piece.min[axis], min[axis])
  )
  const [right, back] = [0, 1].map((axis) =>
    Math.min(piece.max[axis], max[axis])
  )
  if (right <= left || back <= front) return null
  return {
    x: left - piece.min[0],
    y: front - piece.min[1],
    width: right - left,
    depth: back - front,
  }
}

/**
 * The pieces as corrected, in the order of `edits`: those of `found` (`bedPieces` at `tops`)
 * first, then those added. A removed one stays in its place, and no longer cuts the others. Where
 * a corrected piece takes its place in another one, the cut-out follows it.
 */
export function drawnPieces(
  findings: BedFindings,
  found: readonly BedPiece[],
  edits: readonly PieceEdit[],
  tops: readonly number[]
): BedPiece[] {
  const frames = edits.map(({ drawn }, index) =>
    drawn
      ? atHeight(findings, drawn.frame, tops[index] ?? 0)
      : frameOf(found[index])
  )
  return edits.map(({ drawn }, index): BedPiece => {
    const frame = frames[index]
    const own: readonly DrawnCut[] = drawn
      ? drawn.cuts.map((cut) => ({
          ...cut,
          frame: atHeight(findings, cut.frame, tops[index] ?? 0),
        }))
      : drawnFrom(found[index]).cuts
    const cutouts = own.flatMap(
      ({ key, frame: seen, doubtful, byHand }): BedCutout[] => {
        const other = edits.findIndex((_, at) => pieceKey(at) === key)
        if (!byHand && edits.at(other)?.removed && other >= 0) return []
        const follows = !byHand && other >= 0 && edits[other].drawn !== null
        const taken = follows
          ? {
              min: frames[other].min.map((side) => side - NOTCH_GAP),
              max: frames[other].max.map((side) => side + NOTCH_GAP),
            }
          : seen
        const cutout = cutWithin(frame, {
          min: [taken.min[0], taken.min[1]],
          max: [taken.max[0], taken.max[1]],
        })
        return cutout ? [{ key, cutout, doubtful: !byHand && doubtful }] : []
      }
    )
    if (!drawn) return { ...found[index], cutouts }
    return {
      corner: frame.min,
      width: frame.max[0] - frame.min[0],
      depth: frame.max[1] - frame.min[1],
      square: drawn.square,
      cropped: false,
      doubtful: false,
      cutouts,
    }
  })
}
