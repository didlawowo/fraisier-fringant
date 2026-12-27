import type { Point3 } from "@/domain/nc/gcode"
import { cross, dot, invert, mapPoint, minus, unit } from "./bed-photo"
import type { Matrix3, PhotoPixels, PlanePoint } from "./bed-photo"

/*
 * Where a photo taken by hand shows the bed, found from the bed's own holes: round spots of the
 * photo are matched with the holes the machine's kit describes, whichever way up and however
 * tilted the photo is. Holes hidden by a piece or a clamp are expected; too few seen, or two
 * places that explain the photo about as well, give no answer rather than a doubtful one.
 */

/** Where a photo shows the bed's plane. */
export type BedRegistration = {
  /** From the bed's plane (X, Y) to the photo's pixels. */
  readonly matrix: Matrix3
  /** What a millimetre above the bed adds to the matrix's last column. */
  readonly rise: Point3
  /** How many of the bed's holes the photo shows where this puts them. */
  readonly holes: number
  /** How far they are from there, root mean square, in millimetres. */
  readonly error: number
  /** The same count for the best other place: how much this one stands out. */
  readonly runnerUp: number
}

/** A round spot: its centre in pixels, its radius and how much it stands out. */
type Spot = { x: number; y: number; radius: number; strength: number }

type Pair = { bed: PlanePoint; photo: PlanePoint }

/** The longer side photos are searched at, in pixels. */
const SEARCH = 1100
/** The spot radii looked for, as shares of the longer side. */
const RADII = [
  0.0045, 0.006, 0.0075, 0.009, 0.0108, 0.013, 0.0155, 0.0187, 0.0225,
]
const SPOTS = 150
/** The least slope of an edge, in log lightness across two pixels. */
const EDGE = 0.05
/** The directions a circle's edge is counted in, and the share of them a circle needs. */
const SECTORS = 16
const ROUND = 0.5
/** A hole's radius at the bed's surface, in mm, at least and at most. */
const HOLE = [3.4, 6.6]
/** The share of the photo's longer side the bed's holes span, from the least to the most. */
const SPAN = [0.3, 1.3]
/** How far a hole may be from its spot, in mm: before the tilt is known, then after. */
const COARSE = 6
const FINE = 1.5
const MIN_HOLES = 9
/** How many more holes than any other place the answer explains. */
const MARGIN = 3
const TRIED = 150
/** A phone's usual focal length, as a share of the photo's longer side, and how much it varies. */
const LENS = 0.72
const LENS_SPREAD = 0.15

/** Lightness on a logarithmic scale, so that a shadow shifts it without changing contrasts. */
function lightness({ width, height, data }: PhotoPixels) {
  return Float32Array.from({ length: width * height }, (_, index) => {
    const [red, green, blue] = data.subarray(index * 4, index * 4 + 3)
    return Math.log(12 + 0.3 * red + 0.59 * green + 0.11 * blue)
  })
}

/** The mean over discs of about `radius`: three passes of a running mean each way. */
function smooth(
  source: Float32Array,
  width: number,
  height: number,
  radius: number
) {
  const half = Math.max(1, Math.round(radius / 2))
  const pass = (from: Float32Array, step: number, line: number) => {
    const out = new Float32Array(from.length)
    const count = from.length / line
    const stride = step === 1 ? width : 1
    for (let row = 0; row < count; row++) {
      const start = row * stride
      const at = (i: number) =>
        from[start + Math.min(Math.max(i, 0), line - 1) * step]
      let sum = 0
      for (let i = -half; i <= half; i++) sum += at(i)
      for (let i = 0; i < line; i++) {
        out[start + i * step] = sum / (2 * half + 1)
        sum += at(i + half + 1) - at(i - half)
      }
    }
    return out
  }
  let result = source
  for (let i = 0; i < 3; i++)
    result = pass(pass(result, 1, width), width, height)
  return result
}

/** The photo's most complete circles, darker or lighter inside than around. */
function spots(photo: PhotoPixels): Spot[] {
  const { width, height } = photo
  const light = smooth(lightness(photo), width, height, 2)
  const longest = Math.max(width, height)
  const edges: { x: number; y: number; dx: number; dy: number }[] = []
  for (let y = 1; y < height - 1; y++)
    for (let x = 1; x < width - 1; x++) {
      const i = y * width + x
      const dx = light[i + 1] - light[i - 1]
      const dy = light[i + width] - light[i - width]
      const slope = Math.hypot(dx, dy)
      if (slope > EDGE) edges.push({ x, y, dx: dx / slope, dy: dy / slope })
    }
  const found: Spot[] = []
  for (const share of RADII) {
    const radius = share * longest
    // Each edge votes for the centre of the circle it would be part of, by its direction from
    // there: votes from all around count more than as many from one side.
    for (const side of [-1, 1]) {
      const sectors = new Uint8Array(width * height * SECTORS)
      for (const { x, y, dx, dy } of edges) {
        const turn = (Math.atan2(dy, dx) / (2 * Math.PI) + 1) * SECTORS
        const sector = Math.floor(turn) % SECTORS
        for (const stretch of [0.92, 1, 1.08]) {
          const u = Math.round(x + side * dx * radius * stretch)
          const v = Math.round(y + side * dy * radius * stretch)
          if (u < 1 || v < 1 || u >= width - 1 || v >= height - 1) continue
          for (let j = -1; j <= 1; j++)
            for (let k = -1; k <= 1; k++)
              sectors[((v + j) * width + u + k) * SECTORS + sector] = 1
        }
      }
      const round = new Float32Array(width * height)
      for (let i = 0; i < round.length; i++)
        for (let k = 0; k < SECTORS; k++) round[i] += sectors[i * SECTORS + k]
      const votes = smooth(round, width, height, 2)
      const reach = Math.ceil(radius / 2)
      for (let y = reach; y < height - reach; y++)
        for (let x = reach; x < width - reach; x++) {
          const strength = votes[y * width + x] / SECTORS
          if (strength < ROUND) continue
          if (isPeak(votes, width, x, y, reach, votes[y * width + x]))
            found.push({ x, y, radius, strength })
        }
    }
  }
  found.sort((a, b) => b.strength - a.strength)
  const kept: Spot[] = []
  for (const spot of found) {
    if (kept.length >= SPOTS) break
    const near = kept.some(
      ({ x, y, radius }) => Math.hypot(x - spot.x, y - spot.y) < radius / 2
    )
    if (!near) kept.push(spot)
  }
  return kept
}

function isPeak(
  values: Float32Array,
  width: number,
  x: number,
  y: number,
  reach: number,
  value: number
) {
  for (let dy = -reach; dy <= reach; dy++)
    for (let dx = -reach; dx <= reach; dx++)
      if (values[(y + dy) * width + x + dx] > value) return false
  return true
}

/** The spot nearest a point, within `reach` pixels. */
function nearest(all: readonly Spot[], [x, y]: PlanePoint, reach: number) {
  let best: Spot | null = null
  let distance = reach
  for (const spot of all) {
    const away = Math.hypot(spot.x - x, spot.y - y)
    if (away >= distance) continue
    distance = away
    best = spot
  }
  return best
}

/** Each hole with the spot a homography puts it on, no spot serving two holes. */
function pairsOf(
  matrix: Matrix3,
  holes: readonly PlanePoint[],
  all: readonly Spot[],
  tolerance: number
): Pair[] {
  const used = new Set<Spot>()
  return holes.flatMap((bed): Pair[] => {
    const at = mapPoint(matrix, bed)
    const beside = mapPoint(matrix, [bed[0] + 1, bed[1]])
    const above = mapPoint(matrix, [bed[0], bed[1] + 1])
    if (!at || !beside || !above) return []
    const scale = Math.min(
      Math.hypot(beside[0] - at[0], beside[1] - at[1]),
      Math.hypot(above[0] - at[0], above[1] - at[1])
    )
    const spot = nearest(all, at, tolerance * scale)
    if (!spot || used.has(spot)) return []
    used.add(spot)
    return [{ bed, photo: [spot.x, spot.y] }]
  })
}

/** Solves a square system by elimination; null when it has no single solution. */
function solve(rows: number[][]): number[] | null {
  const size = rows.length
  for (let column = 0; column < size; column++) {
    let pivot = column
    for (let row = column + 1; row < size; row++)
      if (Math.abs(rows[row][column]) > Math.abs(rows[pivot][column]))
        pivot = row
    if (Math.abs(rows[pivot][column]) < 1e-10) return null
    ;[rows[column], rows[pivot]] = [rows[pivot], rows[column]]
    for (let row = 0; row < size; row++) {
      if (row === column) continue
      const factor = rows[row][column] / rows[column][column]
      for (let i = column; i <= size; i++)
        rows[row][i] -= factor * rows[column][i]
    }
  }
  return rows.map((row, i) => row[size] / row[i])
}

/**
 * The transform that best takes the pairs' bed points to their pixels: a homography, or without
 * `tilt` an affine one, which a few pairs settle.
 */
function fit(pairs: readonly Pair[], tilt: boolean): Matrix3 | null {
  const size = tilt ? 8 : 6
  if (pairs.length * 2 < size) return null
  const normal = Array.from({ length: size }, () =>
    new Array<number>(size + 1).fill(0)
  )
  // In hundreds of mm and thousands of pixels, for a well conditioned system.
  for (const { bed, photo } of pairs) {
    const [x, y] = [bed[0] / 100, bed[1] / 100]
    const [u, v] = [photo[0] / 1000, photo[1] / 1000]
    for (const row of [
      [x, y, 1, 0, 0, 0, -u * x, -u * y, u],
      [0, 0, 0, x, y, 1, -v * x, -v * y, v],
    ]) {
      const terms = [...row.slice(0, size), row[8]]
      for (let i = 0; i < size; i++)
        for (let j = 0; j <= size; j++) normal[i][j] += terms[i] * terms[j]
    }
  }
  const s = solve(normal)
  if (!s) return null
  const [g, h] = tilt ? [s[6], s[7]] : [0, 0]
  return [
    s[0] * 10,
    s[1] * 10,
    s[2] * 1000,
    s[3] * 10,
    s[4] * 10,
    s[5] * 1000,
    g / 100,
    h / 100,
    1,
  ]
}

/**
 * How far every pixel is from a spot, up to `reach`: what a view is counted against, many
 * thousands of times.
 */
function distances(all: readonly Spot[], size: number, reach: number) {
  const map = new Float32Array(size * size).fill(reach)
  for (const { x, y } of all)
    for (let v = Math.floor(y - reach); v <= y + reach; v++)
      for (let u = Math.floor(x - reach); u <= x + reach; u++) {
        if (u < 0 || v < 0 || u >= size || v >= size) continue
        const at = v * size + u
        map[at] = Math.min(map[at], Math.hypot(u - x, v - y))
      }
  return map
}

/**
 * The flat views, with neither tilt nor mirror, that put the most holes on spots: each two spots
 * on two holes settle one.
 */
function flatViews(
  holes: readonly PlanePoint[],
  all: readonly Spot[],
  size: number
) {
  const xs = holes.map(([x]) => x)
  const ys = holes.map(([, y]) => y)
  const span = Math.max(
    Math.max(...xs) - Math.min(...xs),
    Math.max(...ys) - Math.min(...ys)
  )
  const map = distances(all, size, 30)
  const pairs = holes.flatMap((first, i) =>
    holes.slice(i + 1).flatMap((second) => {
      const [dx, dy] = [second[0] - first[0], second[1] - first[1]]
      const apart = Math.hypot(dx, dy)
      return apart < span * 0.45 ? [] : [{ first, dx, dy, apart }]
    })
  )
  let best: { matrix: Matrix3; count: number }[] = []
  let least = 5
  const keepBest = (count: number) => {
    best = best.sort((one, other) => other.count - one.count).slice(0, count)
  }
  for (const a of all)
    for (const b of all) {
      if (Math.max(a.radius / b.radius, b.radius / a.radius) > 1.5) continue
      const [du, dv] = [b.x - a.x, a.y - b.y]
      const length = Math.hypot(du, dv)
      const radius = Math.max(a.radius, b.radius)
      const smaller = Math.min(a.radius, b.radius)
      for (const { first, dx, dy, apart } of pairs) {
        const scale = length / apart
        const share = (scale * span) / size
        if (share < SPAN[0] || share > SPAN[1]) continue
        if (radius > HOLE[1] * scale || smaller < HOLE[0] * scale) continue
        // The photo's Y runs down, the bed's up.
        const cos = (dx * du + dy * dv) / (apart * apart)
        const sin = (dx * dv - dy * du) / (apart * apart)
        const left = a.x - cos * first[0] + sin * first[1]
        const top = a.y + sin * first[0] + cos * first[1]
        const reach = (COARSE / 2) * scale
        let count = 0
        for (let i = 0; i < holes.length; i++) {
          if (count + holes.length - i < least) break
          const [x, y] = holes[i]
          const u = Math.round(cos * x - sin * y + left)
          const v = Math.round(-sin * x - cos * y + top)
          if (u < 0 || v < 0 || u >= size || v >= size) continue
          if (map[v * size + u] < reach) count++
        }
        if (count < least) continue
        best.push({
          matrix: [cos, -sin, left, -sin, -cos, top, 0, 0, 1],
          count,
        })
        if (best.length < TRIED * 10) continue
        keepBest(TRIED)
        least = Math.max(least, best[best.length - 1].count)
      }
    }
  keepBest(TRIED)
  return best
}

/** The tilts tried, in degrees about the photo's two axes: flat, then leaning each way. */
const TILTS: readonly PlanePoint[] = [
  [0, 0],
  ...[0, 45, 90, 135, 180, 225, 270, 315].map((turn): PlanePoint => [
    20 * Math.cos((turn * Math.PI) / 180),
    20 * Math.sin((turn * Math.PI) / 180),
  ]),
]

/**
 * From a photo's pixels to those it would have looking straight down, for a camera leaning by
 * `tilt` degrees, whose focal length is taken as a phone's: about the photo's height × 0.75.
 */
function levelled([ax, ay]: PlanePoint, width: number, height: number) {
  const focal = 0.75 * Math.max(width, height)
  const [cx, sx] = turnOf(ax)
  const [cy, sy] = turnOf(ay)
  // The rows of a turn about X then Y, applied to rays from the lens.
  const turn: Matrix3 = [
    cy,
    sx * sy,
    cx * sy,
    0,
    cx,
    -sx,
    -sy,
    sx * cy,
    cx * cy,
  ]
  const [u, v] = [width / 2, height / 2]
  const lens: Matrix3 = [focal, 0, u, 0, focal, v, 0, 0, 1]
  const ray: Matrix3 = [
    1 / focal,
    0,
    -u / focal,
    0,
    1 / focal,
    -v / focal,
    0,
    0,
    1,
  ]
  return multiply(multiply(lens, turn), ray)
}

function turnOf(degrees: number): PlanePoint {
  const angle = (degrees * Math.PI) / 180
  return [Math.cos(angle), Math.sin(angle)]
}

function multiply(a: Matrix3, b: Matrix3): Matrix3 {
  const term = (row: number, column: number) =>
    a[row * 3] * b[column] +
    a[row * 3 + 1] * b[column + 3] +
    a[row * 3 + 2] * b[column + 6]
  return [
    term(0, 0),
    term(0, 1),
    term(0, 2),
    term(1, 0),
    term(1, 1),
    term(1, 2),
    term(2, 0),
    term(2, 1),
    term(2, 2),
  ]
}

/** The views of the bed worth settling, whichever way the camera leaned. */
function views(
  holes: readonly PlanePoint[],
  all: readonly Spot[],
  width: number,
  height: number
) {
  const size = Math.max(width, height)
  return TILTS.flatMap((tilt) => {
    const level = levelled(tilt, width, height)
    const back = invert(level)
    const seen = all.flatMap((spot) => {
      const at = mapPoint(level, [spot.x, spot.y])
      return at ? [{ ...spot, x: at[0], y: at[1] }] : []
    })
    return flatViews(holes, seen, size).map(({ matrix, count }) => ({
      matrix: multiply(back, matrix),
      count,
    }))
  })
    .sort((a, b) => b.count - a.count)
    .slice(0, TRIED * 3)
}

/** Lets a flat view tilt until it settles on the holes it explains. */
function settle(
  start: Matrix3,
  holes: readonly PlanePoint[],
  all: readonly Spot[]
) {
  let matrix = start
  for (const tolerance of [COARSE, COARSE, 4, 3, 2, FINE, FINE]) {
    const pairs = pairsOf(matrix, holes, all, tolerance)
    const next = fit(pairs, pairs.length >= 7)
    if (!next) return null
    matrix = next
  }
  return { matrix, pairs: pairsOf(matrix, holes, all, FINE) }
}

/** A camera over the bed: its turn (axis times angle), where the bed's origin is from it, and
 * the logarithm of its focal length as a share of the photo's longer side. */
type Pose = readonly number[]

/** The turn's first two columns: all a plane shows of it. */
function turned([x, y, z]: Pose): [Point3, Point3] {
  const angle = Math.hypot(x, y, z)
  if (angle < 1e-9)
    return [
      [1, 0, 0],
      [0, 1, 0],
    ]
  const [a, b, c] = [x / angle, y / angle, z / angle]
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  const k = 1 - cos
  return [
    [cos + a * a * k, a * b * k + c * sin, a * c * k - b * sin],
    [a * b * k - c * sin, cos + b * b * k, b * c * k + a * sin],
  ]
}

function poseMatrix(pose: Pose, width: number, height: number): Matrix3 {
  const [[a, d, g], [b, e, h]] = turned(pose)
  const focal = Math.exp(pose[6]) * Math.max(width, height)
  const lens: Matrix3 = [focal, 0, width / 2, 0, focal, height / 2, 0, 0, 1]
  return multiply(lens, [a, b, pose[3], d, e, pose[4], g, h, pose[5]])
}

/** What a millimetre along the bed's Z adds to a pose's last column. */
function riseOf(pose: Pose, width: number, height: number): Point3 {
  const [x, y] = turned(pose)
  const up = cross(x, y)
  const focal = Math.exp(pose[6]) * Math.max(width, height)
  return [
    focal * up[0] + (width / 2) * up[2],
    focal * up[1] + (height / 2) * up[2],
    up[2],
  ]
}

/** The camera nearest a homography, for a phone's usual lens. */
function poseOf(matrix: Matrix3, width: number, height: number): Pose {
  const focal = LENS * Math.max(width, height)
  const ray: Matrix3 = [
    1 / focal,
    0,
    -width / 2 / focal,
    0,
    1 / focal,
    -height / 2 / focal,
    0,
    0,
    1,
  ]
  const m = multiply(ray, matrix)
  const size = (Math.hypot(m[0], m[3], m[6]) + Math.hypot(m[1], m[4], m[7])) / 2
  // Halves the two columns' lack of squareness between them.
  const x: Point3 = [m[0] / size, m[3] / size, m[6] / size]
  const y: Point3 = [m[1] / size, m[4] / size, m[7] / size]
  const sum = unit([x[0] + y[0], x[1] + y[1], x[2] + y[2]])
  const gap = minus(x, y)
  const along = dot(gap, sum)
  const apart = unit([
    gap[0] - along * sum[0],
    gap[1] - along * sum[1],
    gap[2] - along * sum[2],
  ])
  const half = Math.SQRT1_2
  const right: Point3 = [
    half * (sum[0] + apart[0]),
    half * (sum[1] + apart[1]),
    half * (sum[2] + apart[2]),
  ]
  const up: Point3 = [
    half * (sum[0] - apart[0]),
    half * (sum[1] - apart[1]),
    half * (sum[2] - apart[2]),
  ]
  const out = cross(right, up)
  // The turn's quaternion, from its largest term: a view from above is near a half turn.
  const [r, s, q] = [right, up, out]
  const terms = [
    1 + r[0] + s[1] + q[2],
    1 + r[0] - s[1] - q[2],
    1 - r[0] + s[1] - q[2],
    1 - r[0] - s[1] + q[2],
  ]
  const rows = [
    [terms[0], s[2] - q[1], q[0] - r[2], r[1] - s[0]],
    [s[2] - q[1], terms[1], r[1] + s[0], q[0] + r[2]],
    [q[0] - r[2], r[1] + s[0], terms[2], s[2] + q[1]],
    [r[1] - s[0], q[0] + r[2], s[2] + q[1], terms[3]],
  ]
  const row = rows[terms.indexOf(Math.max(...terms))]
  const norm = Math.hypot(...row)
  const [w, i, j, k] = row.map((value) => value / norm)
  const angle = 2 * Math.acos(Math.min(1, Math.max(-1, w)))
  const by = angle / Math.max(1e-9, Math.hypot(i, j, k))
  return [
    i * by,
    j * by,
    k * by,
    m[2] / size,
    m[5] / size,
    m[8] / size,
    Math.log(LENS),
  ]
}

/** Moves the camera until the pairs' holes are on their spots, those far off counting less. */
function posed(
  start: Pose,
  pairs: readonly Pair[],
  width: number,
  height: number
) {
  /** Pixels off each spot, then how unusual the lens is. */
  const offs = (pose: Pose) => {
    const matrix = poseMatrix(pose, width, height)
    return [
      ...pairs.flatMap(({ bed, photo }) => {
        const at = mapPoint(matrix, bed)
        return at ? [at[0] - photo[0], at[1] - photo[1]] : [1e3, 1e3]
      }),
      ((pose[6] - Math.log(LENS)) / LENS_SPREAD) * 2,
    ]
  }
  let pose = start
  for (let step = 0; step < 8; step++) {
    const now = offs(pose)
    const slopes = pose.map((value, i) => {
      const by = i > 2 && i < 6 ? 1e-3 : 1e-6
      const moved = offs(pose.map((other, j) => (j === i ? value + by : other)))
      return moved.map((off, row) => (off - now[row]) / by)
    })
    const weights = now.map((off) => 1 / (1 + (off / 3) ** 2))
    const rows = slopes.map((one, i) => [
      ...slopes.map((other, j) => {
        const term = one.reduce(
          (sum, v, row) => sum + v * other[row] * weights[row],
          0
        )
        return i === j ? term * 1.0001 + 1e-9 : term
      }),
      -one.reduce((sum, v, row) => sum + v * now[row] * weights[row], 0),
    ])
    const change = solve(rows)
    if (!change) break
    pose = pose.map((value, i) => value + change[i])
  }
  return pose
}

/**
 * The same place as a camera can see it, with every hole of the bed: where holes are hidden, a
 * camera leaves no room for the bend a free homography could take.
 */
function sharpened(
  start: Matrix3,
  holes: readonly PlanePoint[],
  pins: readonly PlanePoint[],
  all: readonly Spot[],
  width: number,
  height: number
) {
  let pose = poseOf(start, width, height)
  let matrix = poseMatrix(pose, width, height)
  for (const tolerance of [4, 3, 2, FINE, FINE]) {
    const pairs = pairsOf(matrix, [...holes, ...pins], all, tolerance)
    if (pairs.length < 6) return null
    pose = posed(pose, pairs, width, height)
    matrix = poseMatrix(pose, width, height)
  }
  return {
    matrix,
    pairs: pairsOf(matrix, [...holes, ...pins], all, FINE),
    rise: riseOf(pose, width, height),
  }
}

/** The photo at most `SEARCH` pixels long, by averaging, and how much smaller it is. */
function reduced(photo: PhotoPixels) {
  const by = Math.max(1, Math.max(photo.width, photo.height) / SEARCH)
  const width = Math.floor(photo.width / by)
  const height = Math.floor(photo.height / by)
  const data = new Uint8ClampedArray(width * height * 4)
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      const sum = [0, 0, 0]
      let count = 0
      for (let v = Math.floor(y * by); v < (y + 1) * by; v++)
        for (let u = Math.floor(x * by); u < (x + 1) * by; u++) {
          if (u >= photo.width || v >= photo.height) continue
          const from = (v * photo.width + u) * 4
          for (let k = 0; k < 3; k++) sum[k] += photo.data[from + k]
          count++
        }
      const to = (y * width + x) * 4
      for (let k = 0; k < 3; k++) data[to + k] = sum[k] / count
      data[to + 3] = 255
    }
  return { small: { width, height, data }, by }
}

/** How many views of one place are sharpened, and how many places. */
const SAME = 20
const PLACES = 12

/** The corners of the rectangle the bed's holes are in. */
function cornersOf(holes: readonly PlanePoint[]): readonly PlanePoint[] {
  const xs = holes.map(([x]) => x)
  const ys = holes.map(([, y]) => y)
  const [left, right] = [Math.min(...xs), Math.max(...xs)]
  const [front, back] = [Math.min(...ys), Math.max(...ys)]
  return [
    [left, front],
    [right, front],
    [right, back],
    [left, back],
  ]
}

/** Whether two views put the bed elsewhere, or turned another way, by these points of it. */
const differ = (
  one: Matrix3,
  other: Matrix3,
  points: readonly PlanePoint[],
  least: number
) =>
  points.some((point) => {
    const a = mapPoint(one, point)
    const b = mapPoint(other, point)
    return !a || !b || Math.hypot(a[0] - b[0], a[1] - b[1]) > least
  })

/**
 * The first of the views, best first, with at most `SAME` of each place: the many that settle on
 * the best place must not crowd out the runner-up, which tells whether the best is certain.
 */
function byPlace<TView extends { readonly matrix: Matrix3 }>(
  sorted: readonly TView[],
  points: readonly PlanePoint[],
  least: number
): TView[] {
  const places: TView[][] = []
  for (const view of sorted) {
    const place = places.find(
      ([first]) => !differ(first.matrix, view.matrix, points, least)
    )
    if (!place) places.push([view])
    else if (place.length < SAME) place.push(view)
  }
  return places.slice(0, PLACES).flat()
}

/** Where a photo taken by hand shows the bed, or null when its holes do not tell for sure. */
export function registerBed(
  photo: PhotoPixels,
  holes: readonly PlanePoint[],
  /** Its smaller holes, which only sharpen the place the others give. */
  pins: readonly PlanePoint[]
): BedRegistration | null {
  const { small, by } = reduced(photo)
  const all = spots(small)
  const centre: PlanePoint = [
    holes.reduce((sum, [x]) => sum + x, 0) / holes.length,
    holes.reduce((sum, [, y]) => sum + y, 0) / holes.length,
  ]
  const size = Math.max(small.width, small.height)
  const { width, height } = small
  const marks = [centre, holes[0]]
  const elsewhere = size * 0.02
  const candidates = views(holes, all, width, height)
    .flatMap(({ matrix }) => settle(matrix, holes, all) ?? [])
    .sort((a, b) => b.pairs.length - a.pairs.length)
  const settled = byPlace(candidates, marks, elsewhere)
    .flatMap(
      ({ matrix }) => sharpened(matrix, holes, pins, all, width, height) ?? []
    )
    .sort((a, b) => b.pairs.length - a.pairs.length)
  if (!settled.length) return null
  const [best] = settled
  const runnerUp =
    settled.find(({ matrix }) => differ(best.matrix, matrix, marks, elsewhere))
      ?.pairs.length ?? 0
  if (best.pairs.length < MIN_HOLES || best.pairs.length < runnerUp + MARGIN)
    return null
  const { matrix, pairs } = best
  // A corner of the bed out of the photo is one whose place nothing confirms.
  const isShown = (point: PlanePoint) => {
    const at = mapPoint(matrix, point)
    if (!at) return false
    const [u, v] = at
    return u >= 0 && v >= 0 && u <= width && v <= height
  }
  if (!cornersOf(holes).every(isShown)) return null
  const across = mapPoint(matrix, [centre[0] + 1, centre[1]])
  const middle = mapPoint(matrix, centre)
  if (!across || !middle) return null
  const scale = Math.hypot(across[0] - middle[0], across[1] - middle[1])
  const squares = pairs.reduce((sum, { bed, photo: [u, v] }) => {
    const at = mapPoint(matrix, bed) ?? [Infinity, Infinity]
    return sum + (at[0] - u) ** 2 + (at[1] - v) ** 2
  }, 0)
  // Back to the full photo's pixels.
  const [a, b, c, d, e, f, g, h, i] = matrix
  return {
    matrix: [a * by, b * by, c * by, d * by, e * by, f * by, g, h, i],
    rise: [best.rise[0] * by, best.rise[1] * by, best.rise[2]],
    holes: best.pairs.length,
    error: Math.sqrt(squares / pairs.length) / scale,
    runnerUp,
  }
}
