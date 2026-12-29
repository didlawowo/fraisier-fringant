import type { Vec2 } from "../geometry/frame"
import { BRIGHTER } from "./bed-objects"
import type { BedObject, BedView } from "./bed-objects"
import { bedToPhoto, mapPoint } from "./bed-photo"
import type { BedPhoto, PhotoPixels, PlanePoint } from "./bed-photo"
import type { MachineCamera } from "./fixture-kit"

/*
 * The heads of the screws standing in the bed's holes, looked for where they can only be: over
 * each known hole, at each height a screw can stick out. A photo shows a head farther from the
 * camera than its hole is, by its height, and an empty hole as a dark ring with a small gleam.
 * A head is as much lighter than what is around it as an object is than the bed (`BRIGHTER`), so
 * a black screw is not seen.
 */

/** A photo, and which of its pixels shows a point at a height above the bed. */
export type HeadView = {
  readonly photo: PhotoPixels
  readonly pixelOf: (point: PlanePoint, z: number) => PlanePoint | null
}

/** Millimetres: the part of an M5 screw's head, 8.5 to 10 mm wide, sure to be on it. */
const HEAD_RADIUS = 4
/** Millimetres: the ring around it, past the widest head and short of the next hole. */
const RING = [5, 7] as const
/** How far, in mm, a head is looked for off its hole: the play in it, and the photo's error. */
const OFF = 1.5
/** Millimetres: a M5 screw holding a plate or left in its hole sticks out less than this. */
const HIGHEST = 20
/** Millimetres between the points looked at: about a pixel of the machine's camera. */
const STEP = 1

const median = (values: number[]) =>
  values.sort((a, b) => a - b)[values.length >> 1]

/** The log luminance of the pixel at a place in a photo; null outside it. */
function lightAt({ width, height, data }: PhotoPixels, at: PlanePoint | null) {
  if (!at) return null
  const [column, row] = at.map(Math.floor)
  if (column < 0 || row < 0 || column >= width || row >= height) return null
  const from = (row * width + column) * 4
  const mean = (data[from] + data[from + 1] + data[from + 2]) / 765
  return Math.log(mean ** 2.2 + 1e-3)
}

const OFFSETS: readonly PlanePoint[] = (() => {
  const reach = RING[1] / STEP
  const line = Array.from(
    { length: 2 * reach + 1 },
    (_, i) => (i - reach) * STEP
  )
  return line.flatMap((x) => line.map((y) => [x, y] as const))
})()

/** Which of the four sides of a head a point around it is on. */
function sideOf([x, y]: PlanePoint) {
  if (Math.abs(x) > Math.abs(y)) return x > 0 ? 0 : 1
  return y > 0 ? 2 : 3
}

/**
 * How much lighter than its surroundings a disc of a head's size is, on all sides but one, as a
 * piece or another head may touch it there; null where the photo does not show it whole.
 */
function headAt({ photo, pixelOf }: HeadView, [x, y]: Vec2, z: number) {
  const head: number[] = []
  const sides: number[][] = [[], [], [], []]
  for (const offset of OFFSETS) {
    const far = Math.hypot(...offset)
    if (far > RING[1] || (far > HEAD_RADIUS && far < RING[0])) continue
    const light = lightAt(photo, pixelOf([x + offset[0], y + offset[1]], z))
    if (light === null) return null
    if (far <= HEAD_RADIUS) head.push(light)
    else sides[sideOf(offset)].push(light)
  }
  const level = median(head)
  return sides.map((side) => level - median(side)).sort((a, b) => a - b)[1]
}

/** Whether a photo shows what looks like a screw's head over a hole. */
function showsHead(view: HeadView, [x, y]: Vec2) {
  for (let z = 0; z <= HIGHEST; z++)
    for (const dx of [0, -OFF, OFF])
      for (const dy of [0, -OFF, OFF])
        if ((headAt(view, [x + dx, y + dy], z) ?? 0) >= BRIGHTER) return true
  return false
}

/** Whether a head standing in a hole would be wholly in one of the photos, however high it is. */
function wouldShow(views: readonly HeadView[], hole: Vec2) {
  for (let z = 0; z <= HIGHEST; z++)
    if (!views.some((view) => headAt(view, hole, z) !== null)) return false
  return true
}

/** One of the bed's holes, and what the photos show there. */
export type BedHole = {
  readonly at: Vec2
  /** Whether a photo shows what looks like a screw's head over it. */
  readonly head: boolean
  /** Whether nothing is told of it: no photo shows it whole, or something is seen in front of it. */
  readonly hidden: boolean
}

/**
 * What the photos show over each of the bed's holes. One photo showing a head is enough: taking
 * a hole for a screw costs a look at the bed, and a screw for a hole costs a probe. `covered`
 * tells the places of the bed's plane where something else is seen.
 */
export const bedHoles = (
  views: readonly HeadView[],
  holes: readonly Vec2[],
  covered: (at: Vec2) => boolean = () => false
): BedHole[] =>
  holes.map((at) => {
    const head = views.some((view) => showsHead(view, at))
    return { at, head, hidden: !head && (covered(at) || !wouldShow(views, at)) }
  })

/** The machine's camera's photos, to look for heads in. */
const cameraHeadViews = (
  camera: MachineCamera,
  photos: readonly BedPhoto[],
  pictures: readonly PhotoPixels[]
): HeadView[] =>
  photos.map((shot, index) => {
    const planes = Array.from({ length: HIGHEST + 1 }, (_, z) =>
      bedToPhoto(camera, shot, z)
    )
    return {
      photo: pictures[index],
      pixelOf: (point, z) => mapPoint(planes[z], point),
    }
  })

/**
 * What the photos of the machine's camera show over each of the bed's holes. The camera looks
 * from one side: anything seen where a hole is may stand before a screw in it, so that hole is
 * hidden, as is one no photo shows.
 */
export function photographedHoles(
  camera: MachineCamera,
  photos: readonly BedPhoto[],
  pictures: readonly PhotoPixels[],
  { mosaic: { columns, rows, photo }, area, cell }: BedView,
  objects: readonly BedObject[],
  holes: readonly Vec2[]
): BedHole[] {
  const seen = new Set(objects.flatMap(({ cells }) => Array.from(cells)))
  const covered = ([x, y]: Vec2) => {
    const column = Math.floor((x - area.min[0]) / cell)
    const row = Math.floor((area.max[1] - y) / cell)
    if (column < 0 || row < 0 || column >= columns || row >= rows) return true
    const at = row * columns + column
    return photo[at] < 0 || seen.has(at)
  }
  return bedHoles(cameraHeadViews(camera, photos, pictures), holes, covered)
}
