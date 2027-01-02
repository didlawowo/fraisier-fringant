import type { Point3 } from "@/domain/nc/gcode"
import type { Vec2 } from "../geometry/frame"
import { mapPoint } from "./bed-photo"
import type { BedArea, BedPicture, Matrix3, PhotoPixels } from "./bed-photo"
import type { BedRegistration } from "./bed-registration"
import { clampFootprints } from "./clamp-matching"
import type { ClampMatch } from "./clamp-matching"
import { boxModel, fixtureInstance } from "./definitions"
import type { FixtureInstance } from "./definitions"
import { fixtureSolids, restingOn, solidOutline } from "./solids"
import { newId, toMicrometre } from "../primitives"
import type { Plate } from "../plate/plate"
import { plateStockShape } from "../plate/bed-conflicts"

/*
 * What stands on the bed that the project does not know, found in a photo taken by hand: all
 * that is lighter than the bare bed around it, away from the stock and the fixtures the project
 * has. What it is, or how high, a photo does not tell. Dark things on the dark bed go unseen, so
 * finding nothing does not mean the bed is clear. A shiny plate is followed where it mirrors
 * something dark, by how smooth it is. Things that touch are told apart where the photo shows it:
 * by their metal, by a clamp's shape, or where one holds on to the other by a neck.
 */

/** A rectangle on the bed, its length turned `angle` degrees counterclockwise from X. */
export type TurnedArea = {
  readonly centre: Vec2
  readonly length: number
  readonly width: number
  readonly angle: number
}

/** Something the project does not know, by the rectangle of the bed around it. */
export type BedObstacle = {
  /** Where the photo shows it, as if it were flat on the bed. */
  readonly area: TurnedArea
  /** Where it may stand: the photo shows a top farther from the camera than it is. */
  readonly stand: TurnedArea
  /** The surface seen, in mm². */
  readonly surface: number
  /** From 0 to 1, how clearly it stands out from the bed. */
  readonly confidence: number
  /** The bed's hole it is the head of a screw in, when it is one (`screwObstacles`). */
  readonly hole?: Vec2
  /** Whether the photo does not show that hole whole: there may be a screw in it, or none. */
  readonly hidden?: boolean
}

/** What the project has on the bed: its outline seen from above, between two heights. */
export type KnownShape = {
  readonly outline: readonly Vec2[]
  readonly bottom: number
  readonly top: number
}

/** How high an unknown obstacle is drawn, in mm: a photo from above does not tell. */
export const OBSTACLE_HEIGHT = 30
/** The narrower side, in mm, from which something is rather stock than what holds it. */
const STOCK_SIDE = 50
/** The least surface told from a speck or a hole's rim, in mm². */
const LEAST = 12
/** How far around a known shape its edges and their gleam go, in mm. */
const AROUND = 1.5
/** How much lighter than the bed around it something is, at least. */
const LIGHTER = 1.45
/** The share of the picture darker than the bed's own lightness, its holes among it. */
const DARK = 0.2
/** How much more coloured than the grey bed something is, at least, as brass is. */
const COLOURED = 0.3
/** The bed's lightness is averaged over this far, in mm. */
const NEARBY = 20
/** How much a shiny surface's lightness changes from a cell to the next, at most: the bare bed is rougher. */
const SMOOTH = 0.04
/** The least surface of a thing told from the one it touches, in mm²: under it, a gleam or a side of that one. */
const PART = 300

/** The narrowest a thing is, in mm: what holds on to another by less than this is another thing. */
const NECK = 9

/**
 * What a cell shows: nothing, grey metal, coloured metal as brass is, or too little to tell. A
 * clamp found by its shape is a kind of its own, from `CLAMP` up.
 */
const [BARE, GREY, COLOURED_METAL, EITHER, CLAMP] = [0, 1, 2, 3, 4]

/** Where a photo shows the points at a height above the bed. */
export const shifted = (
  { matrix, rise }: BedRegistration,
  z: number
): Matrix3 => {
  const [a, b, c, d, e, f, g, h, i] = matrix
  const [u, v, w]: Point3 = rise
  return [a, b, c + u * z, d, e, f + v * z, g, h, i + w * z]
}

/** The bed seen from above in a photo, over `area`, with cells of side `cell` millimetres. */
export function levelPhoto(
  photo: PhotoPixels,
  registration: BedRegistration,
  area: BedArea,
  cell: number
): BedPicture {
  const columns = Math.ceil((area.max[0] - area.min[0]) / cell)
  const rows = Math.ceil((area.max[1] - area.min[1]) / cell)
  const pixels = new Uint8ClampedArray(columns * rows * 4)
  for (let index = 0; index < columns * rows; index++) {
    const sum = [0, 0, 0, 0]
    // A photo is finer than the cells: a few of its pixels make each.
    for (const right of [0.2, 0.5, 0.8])
      for (const down of [0.2, 0.5, 0.8]) {
        const at = mapPoint(registration.matrix, [
          area.min[0] + ((index % columns) + right) * cell,
          area.max[1] - (Math.floor(index / columns) + down) * cell,
        ])
        if (!at) continue
        const [u, v] = [Math.floor(at[0]), Math.floor(at[1])]
        if (u < 0 || v < 0 || u >= photo.width || v >= photo.height) continue
        const from = (v * photo.width + u) * 4
        for (let k = 0; k < 3; k++) sum[k] += photo.data[from + k]
        sum[3]++
      }
    if (!sum[3]) continue
    for (let k = 0; k < 3; k++) pixels[index * 4 + k] = sum[k] / sum[3]
    pixels[index * 4 + 3] = 255
  }
  return { area, columns, rows, pixels }
}

const least = (values: readonly number[]) =>
  values.reduce((a, b) => Math.min(a, b), Infinity)
const most = (values: readonly number[]) =>
  values.reduce((a, b) => Math.max(a, b), -Infinity)

/** Whether a point is inside a convex or concave outline. */
function isInside([x, y]: Vec2, outline: readonly Vec2[]) {
  let inside = false
  for (const [i, [ax, ay]] of outline.entries()) {
    const [bx, by] = outline[(i + 1) % outline.length]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax)
      inside = !inside
  }
  return inside
}

/** How far a point is from an outline's sides. */
function distanceTo([x, y]: Vec2, outline: readonly Vec2[]) {
  return Math.min(
    ...outline.map(([ax, ay], i) => {
      const [bx, by] = outline[(i + 1) % outline.length]
      const [dx, dy] = [bx - ax, by - ay]
      const length = dx * dx + dy * dy
      const along = length ? ((x - ax) * dx + (y - ay) * dy) / length : 0
      const t = Math.min(1, Math.max(0, along))
      return Math.hypot(x - ax - t * dx, y - ay - t * dy)
    })
  )
}

/** The bed's plane point a photo's pixel shows. */
function onBed(matrix: Matrix3, [u, v]: Vec2): Vec2 | null {
  const [a, b, c, d, e, f, g, h, i] = matrix
  const [p, q, r, s] = [a - u * g, b - u * h, d - v * g, e - v * h]
  const [m, n] = [u * i - c, v * i - f]
  const det = p * s - q * r
  return det ? [(m * s - q * n) / det, (p * n - r * m) / det] : null
}

/** Where the photo shows the shapes on the bed's plane: from their bottoms to their tops. */
function knownCells(
  { area, columns, rows }: BedPicture,
  cell: number,
  registration: BedRegistration,
  known: readonly KnownShape[]
) {
  const covered = new Uint8Array(columns * rows)
  for (const { outline, bottom, top } of known) {
    for (const z of [bottom, (bottom + top) / 2, top]) {
      const seen = outline.flatMap((point): Vec2[] => {
        const pixel = mapPoint(shifted(registration, z), point)
        const at = pixel && onBed(registration.matrix, pixel)
        return at ? [at] : []
      })
      for (let index = 0; index < covered.length; index++) {
        if (covered[index]) continue
        const point: Vec2 = [
          area.min[0] + ((index % columns) + 0.5) * cell,
          area.max[1] - (Math.floor(index / columns) + 0.5) * cell,
        ]
        if (isInside(point, seen) || distanceTo(point, seen) < AROUND)
          covered[index] = 1
      }
    }
  }
  return covered
}

/** The bare bed's own lightness, over the whole picture. */
function bedDarkness(light: Float32Array, free: Uint8Array) {
  const values = [...light.filter((_, i) => free[i])].sort((a, b) => a - b)
  // The bed is the darkest wide surface: stock nobody declared can cover most of it.
  return values[Math.floor(values.length * DARK)] ?? 0
}

/** The bare bed's lightness around each cell, from what looks like it nearby. */
function bedLight(
  light: Float32Array,
  free: Uint8Array,
  columns: number,
  rows: number,
  reach: number,
  middle: number
) {
  let bed = new Float32Array(light.length).fill(middle)
  for (let pass = 0; pass < 4; pass++) {
    const like = light.map((value, i) =>
      free[i] && value < bed[i] * 1.35 && value > bed[i] * 0.6 ? 1 : 0
    )
    const sums = tableOf(
      light.map((value, i) => value * like[i]),
      columns
    )
    const counts = tableOf(like, columns)
    bed = bed.map((value, i) => {
      const [x, y] = [i % columns, Math.floor(i / columns)]
      const box = [
        Math.max(0, x - reach),
        Math.max(0, y - reach),
        Math.min(columns, x + reach + 1),
        Math.min(rows, y + reach + 1),
      ] as const
      const count = within(counts, columns, box)
      return count > 20 ? within(sums, columns, box) / count : value
    })
  }
  return bed
}

/** Sums of all cells above and left of each corner, to sum any box from four of them. */
function tableOf(values: Float32Array, columns: number) {
  const wide = columns + 1
  const table = new Float64Array(wide * (values.length / columns + 1))
  for (let i = 0; i < values.length; i++) {
    const at = (Math.floor(i / columns) + 1) * wide + (i % columns) + 1
    table[at] =
      values[i] + table[at - 1] + table[at - wide] - table[at - wide - 1]
  }
  return table
}

function within(
  table: Float64Array,
  columns: number,
  [left, top, right, bottom]: readonly [number, number, number, number]
) {
  const wide = columns + 1
  return (
    table[bottom * wide + right] -
    table[top * wide + right] -
    table[bottom * wide + left] +
    table[top * wide + left]
  )
}

/** Cells that are set, or with `every` all set, within one cell of each. */
function around(cells: Uint8Array, columns: number, every: boolean) {
  const rows = cells.length / columns
  return cells.map((_, i) => {
    const [x, y] = [i % columns, Math.floor(i / columns)]
    let set = 0
    let total = 0
    for (let v = Math.max(0, y - 1); v <= Math.min(rows - 1, y + 1); v++)
      for (let u = Math.max(0, x - 1); u <= Math.min(columns - 1, x + 1); u++) {
        total++
        set += cells[v * columns + u]
      }
    return Number(every ? set === total : set > 0)
  })
}

/** The cells beside a cell, up, down, left and right, within the picture. */
const beside = (at: number, columns: number, count: number) =>
  [at - columns, at + columns, at - 1, at + 1].filter(
    (next) =>
      next >= 0 &&
      next < count &&
      Math.abs((next % columns) - (at % columns)) <= 1
  )

/**
 * The cells that touch each other and are of one kind, group by group. A cell of either kind goes
 * with the first group that reaches it, and never joins two groups of different kinds.
 */
function groupsOf(kinds: Uint8Array, columns: number) {
  const seen = new Uint8Array(kinds.length)
  const groups: number[][] = []
  for (const either of [false, true])
    for (let start = 0; start < kinds.length; start++) {
      const kind = kinds[start]
      if (kind === BARE || seen[start] || (kind === EITHER) !== either) continue
      const cells = [start]
      seen[start] = 1
      for (const at of cells)
        for (const next of beside(at, columns, kinds.length)) {
          if (seen[next]) continue
          if (kinds[next] !== kind && kinds[next] !== EITHER) continue
          seen[next] = 1
          cells.push(next)
        }
      groups.push(cells)
    }
  return groups
}

/**
 * A group's cells, parted where it narrows to a neck under `reach` cells a side: a clamp whose end
 * lies on the corner of a plate of the same metal is not that plate. What the group encloses
 * counts as full, so a frame or a clamp's slot parts nothing. Every cell goes to the wide part
 * nearest to it: none is lost. No part is under `fewest` cells.
 */
function partsOf(
  cells: readonly number[],
  columns: number,
  count: number,
  reach: number,
  fewest: number
) {
  if (cells.length < 2 * fewest) return [cells]
  const full = new Uint8Array(count).fill(1)
  for (const at of cells) full[at] = 0
  // What is not the group and reaches the picture's sides is outside it; the rest it encloses.
  const outside: number[] = []
  for (let at = 0; at < count; at++) {
    const onSide = at < columns || at >= count - columns || at % columns === 0
    if (full[at] && (onSide || (at + 1) % columns === 0)) outside.push(at)
  }
  for (const at of outside) full[at] = 0
  for (const at of outside)
    for (const next of beside(at, columns, count)) {
      if (!full[next]) continue
      full[next] = 0
      outside.push(next)
    }
  for (const at of cells) full[at] = 1
  let wide: Uint8Array = full
  for (let step = 0; step < reach; step++) wide = around(wide, columns, true)
  const cores = groupsOf(wide, columns)
  if (cores.length < 2) return [cells]
  const part = new Int32Array(count).fill(-1)
  const reached = cores.flatMap((core, index) => {
    for (const at of core) part[at] = index
    return core
  })
  for (const at of reached)
    for (const next of beside(at, columns, count)) {
      if (!full[next] || part[next] >= 0) continue
      part[next] = part[at]
      reached.push(next)
    }
  const parts = cores.map((_, index) =>
    cells.filter((at) => part[at] === index)
  )
  // A part too small to be a thing is the ragged side of one: such a group stays whole.
  return parts.every((found) => found.length >= fewest) ? parts : [cells]
}

/** The corners of a turned rectangle, in order around it. */
export function turnedCorners({ centre, length, width, angle }: TurnedArea) {
  const turn = (angle * Math.PI) / 180
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
  const signs = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ] as const
  return signs.map(([along, across]): Vec2 => {
    const [x, y] = [(along * length) / 2, (across * width) / 2]
    return [centre[0] + x * cos - y * sin, centre[1] + x * sin + y * cos]
  })
}

/** The rectangle turned by `angle` degrees around points. */
function rectangleAt(points: readonly Vec2[], angle: number): TurnedArea {
  const turn = (angle * Math.PI) / 180
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
  const along = points.map(([x, y]) => x * cos + y * sin)
  const across = points.map(([x, y]) => y * cos - x * sin)
  const [left, right] = [least(along), most(along)]
  const [low, high] = [least(across), most(across)]
  const [x, y] = [(left + right) / 2, (low + high) / 2]
  return {
    centre: [x * cos - y * sin, x * sin + y * cos],
    length: right - left,
    width: high - low,
    angle,
  }
}

/** The smallest rectangle around cells, at an angle told to 5°. */
function rectangleAround(middles: readonly Vec2[], cell: number): TurnedArea {
  let best = rectangleAt(middles, 0)
  for (let angle = 5; angle < 90; angle += 5) {
    const next = rectangleAt(middles, angle)
    // A square one is kept unless turning it clearly fits better.
    if (next.length * next.width < best.length * best.width * 0.95) best = next
  }
  return { ...best, length: best.length + cell, width: best.width + cell }
}

/** Where something seen in `area` can stand, whether it is flat or as high as is assumed. */
export function standOf(
  area: TurnedArea,
  registration: BedRegistration
): TurnedArea {
  const high = shifted(registration, OBSTACLE_HEIGHT)
  const corners = turnedCorners(area)
  const lower = corners.flatMap((corner): Vec2[] => {
    const pixel = mapPoint(registration.matrix, corner)
    const at = pixel && onBed(high, pixel)
    return at ? [at] : []
  })
  return rectangleAt([...corners, ...lower], area.angle)
}

/** Whether something is as wide as stock, not as what holds it. */
export const isStockSized = ({ area }: BedObstacle) =>
  Math.min(area.length, area.width) >= STOCK_SIDE

/** An obstacle as a fixture nobody has checked, as high as can be: a box over all it may stand on. */
export function obstacleFixture(
  { stand }: Pick<BedObstacle, "stand">,
  name: string
): FixtureInstance {
  const [x, y] = stand.centre
  return {
    ...fixtureInstance({
      id: newId(),
      name,
      kind: "other",
      color: "#d97706",
      defaultEnabled: false,
      defaultPosition: [toMicrometre(x), toMicrometre(y), 0],
      defaultRotation: [0, 0, stand.angle],
      model: boxModel(
        Math.ceil(stand.length),
        Math.ceil(stand.width),
        OBSTACLE_HEIGHT
      ),
    }),
    fromPhoto: true,
    heightUnknown: true,
  }
}

/** What the project has on a device's bed: the stock and the fixtures of all its plates. */
export function knownShapes(plates: readonly Plate[]): KnownShape[] {
  const stocks = plates.flatMap((plate) => {
    const shape = plateStockShape(plate)
    return shape ? (shape.parts ?? [shape]) : []
  })
  const fixtures = plates.flatMap(({ setup }) =>
    restingOn(fixtureSolids(setup.fixtures), stocks)
  )
  return [...stocks.map((stock) => ({ name: "", ...stock })), ...fixtures].map(
    (solid) => ({
      outline: solidOutline(solid),
      bottom: solid.min[2],
      top: solid.max[2],
    })
  )
}

/** What the photo shows on the bed besides the shapes the project knows. */
export function bedObstacles(
  picture: BedPicture,
  registration: BedRegistration,
  known: readonly KnownShape[],
  clamps: readonly ClampMatch[] = []
): BedObstacle[] {
  const { area, columns, rows, pixels } = picture
  const cell = (area.max[0] - area.min[0]) / columns
  const covered = knownCells(picture, cell, registration, known)
  const free = covered.map((value, i) =>
    Number(!value && pixels[i * 4 + 3] > 0)
  )
  const light = Float32Array.from({ length: free.length }, (_, i) => {
    const [red, green, blue] = pixels.subarray(i * 4, i * 4 + 3)
    return 1 + 0.3 * red + 0.59 * green + 0.11 * blue
  })
  const dark = bedDarkness(light, free)
  const bed = bedLight(
    light,
    free,
    columns,
    rows,
    Math.round(NEARBY / cell),
    dark
  )
  const colour = Float32Array.from({ length: free.length }, (_, i) => {
    const rgb = pixels.subarray(i * 4, i * 4 + 3)
    return (Math.max(...rgb) - Math.min(...rgb)) / light[i]
  })
  // Dark cells' colour is only noise.
  let stands = free.map((value, i) =>
    Number(
      value &&
        (light[i] > bed[i] * LIGHTER ||
          (colour[i] > COLOURED && light[i] > bed[i] * 0.8))
    )
  )
  // Dust and scratches are a cell wide; a screw's socket parts its head.
  stands = around(around(stands, columns, true), columns, false)
  for (const every of [false, false, true, true])
    stands = around(stands, columns, every)
  // A shiny plate mirrors the room: where it shows something dark it is no lighter than the bed,
  // whose lightness was then taken from it. No edge parts that from the rest of the plate, so what
  // stands goes on over cells hardly different from the last, while lighter than the dark bed.
  const reached = [...stands.keys()].filter((at) => stands[at])
  for (const at of reached)
    for (const next of beside(at, columns, stands.length)) {
      if (stands[next] || !free[next] || light[next] <= dark * LIGHTER) continue
      if (Math.abs(light[next] / light[at] - 1) > SMOOTH) continue
      stands[next] = 1
      reached.push(next)
    }
  // Brass against aluminium is two things, though they touch: coloured metal parts from grey.
  const kinds = stands.map((value, i) => {
    if (!value) return BARE
    return colour[i] > COLOURED ? COLOURED_METAL : GREY
  })
  // So is a clamp on a plate of its own metal, which only its shape tells from it.
  clamps.forEach((clamp, index) => {
    const under = clampFootprints(picture, [clamp], cell)
    for (let i = 0; i < kinds.length; i++)
      if (kinds[i] !== BARE && under[i]) kinds[i] = CLAMP + index
  })
  // A gleam on brass is grey and a reflection on aluminium coloured. What is too small to be a
  // thing of its own goes with what it touches; so does what has more of a wider thing around it
  // than of the bare bed, as an engraving that shines has.
  const groups = groupsOf(kinds, columns)
  const size = new Int32Array(kinds.length)
  for (const cells of groups) for (const at of cells) size[at] = cells.length
  const loose = groups.filter((cells) => {
    if (cells.length * cell * cell < PART) return true
    let [wider, bare] = [0, 0]
    for (const at of cells)
      for (const next of beside(at, columns, kinds.length)) {
        if (kinds[next] === BARE) bare++
        else if (size[next] > cells.length) wider++
      }
    return wider > bare
  })
  for (const cells of loose) for (const at of cells) kinds[at] = EITHER
  const things = groupsOf(kinds, columns)
    .filter((cells) => cells.length * cell * cell >= LEAST)
    .flatMap((cells) =>
      partsOf(
        cells,
        columns,
        kinds.length,
        Math.round(NECK / 2 / cell),
        PART / cell / cell
      )
    )
  const obstacles: BedObstacle[] = []
  for (const cells of things) {
    const surface = cells.length * cell * cell
    const middles = cells.map((at): Vec2 => [
      area.min[0] + ((at % columns) + 0.5) * cell,
      area.max[1] - (Math.floor(at / columns) + 0.5) * cell,
    ])
    const contrast =
      cells.reduce((sum, at) => sum + light[at] / bed[at], 0) / cells.length
    const seenIn = rectangleAround(middles, cell)
    obstacles.push({
      area: seenIn,
      stand: standOf(seenIn, registration),
      surface,
      confidence: Math.min(
        1,
        Math.max(0, contrast - 1) * Math.min(1, surface / 30)
      ),
    })
  }
  return obstacles.sort((a, b) => b.surface - a.surface)
}
