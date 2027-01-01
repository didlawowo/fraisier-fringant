import {
  EndType,
  FillRule,
  JoinType,
  areaD,
  inflatePathsD,
  intersectD,
  unionD,
} from "clipper2-ts"
import type { Vec2 } from "../geometry/frame"
import { boundsOf, rectCorners } from "../geometry/rect"
import type { GCodeSegment, Point3, ProgramSettle } from "../nc/gcode"
import type { PlateSetup } from "../plate/plate"
import type { Stock } from "../stock/stock"
import { heightAt, profileOf } from "../tools/cut-engagement"
import type { CutToolSpan, Profile } from "../tools/cut-engagement"
import { isProbeSlot } from "../tools/tool-table"
import { contourFrame } from "./contour-frame"
import { withoutDust } from "./part/region"
import type { PartSource } from "./part/source"

/*
 * Runs a compiled program again on a virtual plate, and compares what it leaves with the parts
 * wanted. It knows nothing of how the program was planned: it reads the program's moves alone.
 *
 * The plate is a height field over the stock (2.5D), a cell at most `FINEST_CELL` wide unless
 * the stock is too large. A cell stands for its centre: whether the cutter covers it, and which
 * surface of the part it is on, are computed exactly there, so the cell bounds how small a thing
 * can be missed, not how far off a wall is measured.
 *
 * Millimetres, in the program's coordinates (from the plate's work origin).
 */

/** A part the program is to leave, and the lines of the compiled program that cut it. */
export type WantedPart = Pick<
  PartSource,
  "shape" | "position" | "rotation" | "overcut" | "tabs"
> & {
  readonly operationId: string
  /** Inclusive 1-based lines of the compiled program. */
  readonly startLine: number
  readonly endLine: number
}

/** An operation of the program, whatever its kind, and its lines. */
export type ProgramOperation = Pick<
  WantedPart,
  "operationId" | "startLine" | "endLine"
>

export type MaterialCheckInput = {
  /** The compiled program's moves. */
  readonly segments: readonly GCodeSegment[]
  /** Its moves that give Z the height it already has, which may have no segment. */
  readonly settles: readonly ProgramSettle[]
  /**
   * Lines after which the tool stands at the machine's clearance, above everything, until a move
   * sets Z. It starts the program there too.
   */
  readonly lifts: readonly number[]
  /** The tools that make the moves, in program order. */
  readonly cutters: readonly CutToolSpan[]
  /** The stock and where it lies; its cut-outs hold no material. */
  readonly setup: Pick<
    PlateSetup,
    "stockAnchor" | "stockTurn" | "workOrigin"
  > & {
    readonly stock: Pick<Stock, "width" | "depth" | "height" | "cutouts">
  }
  readonly parts: readonly WantedPart[]
  /** Every operation of the program, in program order: any of them can spoil a part. */
  readonly operations: readonly ProgramOperation[]
  /**
   * Where clamps press on the stock, from its unturned minimum corner. Material none of them
   * presses on is loose. Without any, the largest piece left counts as held.
   */
  readonly holds: readonly (readonly Vec2[])[]
}

export type MaterialProblemCode =
  | "cuts-part"
  | "rapid-in-stock"
  | "loose-part"
  | "too-deep"
  | "unknown-tool"
  | "not-cleared"
  | "left-over"

export type MaterialProblem = {
  readonly code: MaterialProblemCode
  readonly severity: "error" | "warning"
  /** The operation at fault. */
  readonly operationId: string
  /** The operation of the part bitten, freed or left unfinished; absent when no part is. */
  readonly partId?: string
  /** The compiled program's line: the first one at fault, or for material left, the last over it. */
  readonly line: number
  /** How many lines are at fault. */
  readonly lineCount: number
  readonly at: Point3
  /**
   * How much: mm² of the part bitten, of the piece freed or of the surface left too high; mm of
   * metal a rapid goes through, or of depth under the stock's bottom; the number of a tool whose
   * shape is not known.
   */
  readonly amount: number
}

/** How far into a wall, or past it, the cutter may go before it is reported. */
export const WALL_TOLERANCE = 0.1
/** The same in depth. */
export const DEPTH_TOLERANCE = 0.05
const FINEST_CELL = 0.05
const MAX_CELLS = 10_000_000
/** Material thinner than this under the cutter holds nothing. */
const HOLDING_THICKNESS = 0.1
/** Less material than this left on a part is what a round cutter leaves in a corner. */
const LEFT_OVER_AREA = 0.5
/**
 * More than this left where the cutter had room to go was forgotten, mm². Lone cells are how the
 * map rounds a wall: only those in a block of two by two count,
 * unless together they are as much as `LEFT_OVER_AREA`: a long, thin ridge.
 */
const NOT_CLEARED_AREA = 0.02
/** Tabs and the ramps down from them leave at most this share of a part's outline uncut. */
const TABBED_SHARE = 0.75
/** Closes the hairline between two levels traced on their own. */
const SEAM = 0.01
/** Places along a move where the height of a shaped cutter over a cell is taken. */
const SHAPED_STEPS = 16
/** A lifted tool is taken to be this far above the stock. */
const CLEARANCE = 1_000

/** The cell a stock is checked with. */
export const materialCell = ({
  width,
  depth,
}: Pick<Stock, "width" | "depth">) =>
  Math.max(FINEST_CELL, Math.sqrt((width * depth) / MAX_CELLS))

type Paths = ReturnType<typeof unionD>

type Grid = {
  readonly x: number
  readonly y: number
  readonly cell: number
  readonly columns: number
  readonly rows: number
}

const pathsOf = (rings: readonly (readonly Vec2[])[]): Paths =>
  rings.map((ring) => ring.map(([x, y]) => ({ x, y })))

const grown = (paths: Paths, by: number): Paths =>
  inflatePathsD(
    withoutDust(paths),
    by,
    JoinType.Round,
    EndType.Polygon,
    2,
    5,
    0.002
  )

/** Sets every cell whose centre is inside the paths (even-odd) to `value`. */
function paint(
  grid: Grid,
  field: Float32Array | Uint16Array | Uint8Array,
  paths: Paths,
  value: number
) {
  const crossings = new Map<number, number[]>()
  for (const path of paths)
    for (const [index, b] of path.entries()) {
      const a = path[(index || path.length) - 1]
      if (a.y === b.y) continue
      const [low, high] = a.y < b.y ? [a, b] : [b, a]
      const from = Math.ceil((low.y - grid.y) / grid.cell - 0.5)
      const to = Math.ceil((high.y - grid.y) / grid.cell - 0.5)
      for (let row = Math.max(0, from); row < Math.min(to, grid.rows); row++) {
        const y = grid.y + (row + 0.5) * grid.cell
        const x = low.x + ((high.x - low.x) * (y - low.y)) / (high.y - low.y)
        const found = crossings.get(row)
        if (found) found.push(x)
        else crossings.set(row, [x])
      }
    }
  for (const [row, found] of crossings) {
    found.sort((a, b) => a - b)
    for (let index = 0; index + 1 < found.length; index += 2) {
      const from = Math.ceil((found[index] - grid.x) / grid.cell - 0.5)
      const to = Math.ceil((found[index + 1] - grid.x) / grid.cell - 0.5)
      field.fill(
        value,
        row * grid.columns + Math.max(0, from),
        row * grid.columns + Math.min(grid.columns, Math.max(0, to))
      )
    }
  }
}

/** Calls `visit` with the cells of each row within `radius` of a move, seen from above. */
function sweep(
  grid: Grid,
  [ax, ay]: Point3,
  [bx, by]: Point3,
  radius: number,
  visit: (row: number, from: number, to: number) => void
) {
  const { x, y, cell, columns, rows } = grid
  const [dx, dy] = [bx - ax, by - ay]
  const length = Math.hypot(dx, dy)
  // How high on the disc the edge that a slanted move draws touches it.
  const touch = length ? (radius * Math.abs(dx)) / length : 0
  const lean = Math.sign(dx * dy) || 1
  const first = Math.ceil((Math.min(ay, by) - radius - y) / cell - 0.5)
  const last = Math.floor((Math.max(ay, by) + radius - y) / cell - 0.5)
  /** The furthest the discs along the move reach on a row, to the right or the left. */
  const reach = (v: number, side: 1 | -1) => {
    let t = side * dx > 0 ? 1 : 0
    if (dy) t = (v + side * lean * touch - ay) / dy
    t = Math.min(1, Math.max(0, t))
    const off = v - (ay + dy * t)
    const half = radius * radius - off * off
    return half < 0 ? null : ax + dx * t + side * Math.sqrt(half)
  }
  for (let row = Math.max(0, first); row <= Math.min(rows - 1, last); row++) {
    const v = y + (row + 0.5) * cell
    const [left, right] = [reach(v, -1), reach(v, 1)]
    if (left === null || right === null) continue
    const from = Math.max(0, Math.ceil((left - x) / cell - 0.5))
    const to = Math.min(columns - 1, Math.floor((right - x) / cell - 0.5))
    if (from <= to) visit(row, from, to)
  }
}

/** The tip's lowest height over a cell of the move's row, for a flat or a shaped cutter. */
function cutterOver(
  grid: Grid,
  [ax, ay, az]: Point3,
  [bx, by, bz]: Point3,
  { radius, flat, profile }: Cutter
): (row: number, column: number) => number {
  const length = Math.hypot(bx - ax, by - ay)
  if (flat && (length === 0 || az === bz)) {
    const lowest = Math.min(az, bz)
    return () => lowest
  }
  const ux = length ? (bx - ax) / length : 0
  const uy = length ? (by - ay) / length : 0
  const slope = length ? (bz - az) / length : 0
  return (row, column) => {
    const px = grid.x + (column + 0.5) * grid.cell - ax
    const py = grid.y + (row + 0.5) * grid.cell - ay
    const along = px * ux + py * uy
    const aside2 = Math.max(0, px * px + py * py - along * along)
    // The cell is under the cutter while its centre crosses a chord of the disc.
    const half = Math.sqrt(Math.max(0, radius * radius - aside2))
    const from = Math.min(length, Math.max(0, along - half))
    const to = Math.min(length, Math.max(0, along + half))
    // A flat end is lowest over it at one end of the chord.
    if (flat) return az + slope * (slope < 0 ? to : from)
    let lowest = Infinity
    for (let step = 0; step <= SHAPED_STEPS; step++) {
      const at = from + ((to - from) * step) / SHAPED_STEPS
      const away = Math.min(radius, Math.hypot(Math.sqrt(aside2), along - at))
      const tip = length ? az + slope * at : Math.min(az, bz)
      lowest = Math.min(lowest, tip + heightAt(profile, away))
    }
    return lowest
  }
}

type Cutter = {
  readonly radius: number
  readonly profile: Profile
  readonly flat: boolean
}

function cutterOf({ flutes }: CutToolSpan): Cutter | null {
  const profile = profileOf(flutes)
  if (!profile) return null
  return {
    radius: profile.radius,
    profile,
    flat: profile.heights.every((height) => height < 1e-6),
  }
}

/** A surface a cell is on: the part it belongs to, and the height it is wanted at. */
type Surface = {
  readonly part: number
  readonly z: number
  readonly kind: "level" | "hole" | "outline"
}

/** The parts drawn on the grid. */
function drawParts(
  grid: Grid,
  parts: readonly WantedPart[],
  frame: ReturnType<typeof contourFrame>,
  /** The radius of the cutter that makes each part, or null when it is not known. */
  radii: readonly (number | null)[]
) {
  const cells = grid.columns * grid.rows
  /** The surface under each cell that must stay, `WALL_TOLERANCE` inside the part; 0 for none. */
  const kept = new Uint16Array(cells)
  /** The surface each cell is to be cut down to, `WALL_TOLERANCE` around the part; 0 for none. */
  const wanted = new Uint16Array(cells)
  const surfaces: Surface[] = [{ part: -1, z: -Infinity, kind: "level" }]
  const add = (surface: Surface) => surfaces.push(surface) - 1
  /** Each part seen from above, `WALL_TOLERANCE` inside its walls. */
  const solids: Paths[] = []
  /** 1 where the part's cutter cannot stand, as something higher is within its radius. */
  const crowded = new Uint8Array(cells).fill(1)
  for (const [part, { shape, position, rotation }] of parts.entries()) {
    const angle = (rotation * Math.PI) / 180
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
    const levels = [...shape.levels]
      .sort((a, b) => a.depth - b.depth)
      .map(({ depth, rings }) => ({
        z: frame.topZ - depth,
        paths: pathsOf(
          rings.map((ring) =>
            ring.map(([u, v]) =>
              frame.work([
                position[0] + u * cos - v * sin,
                position[1] + u * sin + v * cos,
              ])
            )
          )
        ),
      }))
    /** The part's section at each level: all that is as high or higher. */
    const sections = levels.map(({ z }, index) => ({
      z,
      paths: grown(
        unionD(
          levels.slice(0, index + 1).flatMap(({ paths }) => paths),
          FillRule.NonZero
        ),
        SEAM
      ),
    }))
    const silhouette = sections[sections.length - 1].paths
    const outline = silhouette.filter((path) => areaD(path) > 0)
    const radius = radii[part]
    const room = radius === null ? null : Math.max(0, radius - WALL_TOLERANCE)
    solids.push(grown(silhouette, -WALL_TOLERANCE - SEAM))
    const crowd = (higher: Paths) => {
      if (room !== null) paint(grid, crowded, grown(higher, room), 1)
    }
    // From the outside in and the lowest up, each over what it is higher than.
    paint(
      grid,
      wanted,
      grown(outline, WALL_TOLERANCE - SEAM + 2 * grid.cell),
      add({ part, z: frame.bottomZ, kind: "outline" })
    )
    paint(
      grid,
      wanted,
      grown(outline, WALL_TOLERANCE - SEAM),
      add({ part, z: frame.bottomZ, kind: "hole" })
    )
    if (room !== null) paint(grid, crowded, outline, 0)
    crowd(silhouette)
    for (const [index, { z, paths }] of [...sections.entries()].reverse()) {
      const surface = add({ part, z, kind: "level" })
      paint(grid, wanted, grown(paths, WALL_TOLERANCE - SEAM), surface)
      paint(grid, kept, grown(paths, -WALL_TOLERANCE - SEAM), surface)
      if (room !== null) paint(grid, crowded, paths, 0)
      if (index) crowd(sections[index - 1].paths)
    }
  }
  return { kept, wanted, crowded, surfaces, solids }
}

/** A cut through the stock: the step that made it, and how many cells were through by then. */
type Breach = { readonly move: number; readonly cells: number }

type Release = {
  readonly move: number
  readonly area: number
  readonly part: number
}

/**
 * The pieces the program frees, and the move that frees each. Read backwards: from the pieces
 * left at the end, the material cut through is put back, and where that joins two pieces, the
 * cut had parted them.
 */
function releases(
  grid: Grid,
  field: Float32Array,
  kept: Uint16Array,
  surfaces: readonly Surface[],
  through: readonly number[],
  breaches: readonly Breach[],
  held: Uint8Array | null,
  bottom: number,
  diameterAt: (move: number) => number
): Release[] {
  const { columns, cell } = grid
  const labels = new Int32Array(field.length)
  const parent = [0]
  const area = [0]
  const holding = [false]
  const partOf = [-1]
  const boxes: [number, number, number, number][] = [[0, 0, 0, 0]]
  const create = () => {
    parent.push(parent.length)
    area.push(0)
    holding.push(false)
    partOf.push(-1)
    boxes.push([Infinity, Infinity, -Infinity, -Infinity])
    return parent.length - 1
  }
  const find = (node: number) => {
    let root = node
    while (parent[root] !== root) root = parent[root] = parent[parent[root]]
    return root
  }
  const extend = (root: number, index: number) => {
    const column = index % columns
    const row = (index - column) / columns
    const box = boxes[root]
    if (column < box[0]) box[0] = column
    if (row < box[1]) box[1] = row
    if (column > box[2]) box[2] = column
    if (row > box[3]) box[3] = row
    area[root]++
    if (held?.[index]) holding[root] = true
    if (kept[index]) partOf[root] = surfaces[kept[index]].part
  }
  const around = [-1, 1, -columns, columns]

  // The grid has a border without stock, so every cell of material has four neighbours.
  const stack: number[] = []
  const solid = bottom + HOLDING_THICKNESS
  for (let seed = 0; seed < field.length; seed++) {
    if (labels[seed] || !(field[seed] > solid)) continue
    const node = create()
    labels[seed] = node
    stack.push(seed)
    for (let index = stack.pop(); index !== undefined; index = stack.pop()) {
      extend(node, index)
      for (const step of around) {
        const next = index + step
        if (labels[next] || !(field[next] > solid)) continue
        labels[next] = node
        stack.push(next)
      }
    }
  }
  if (!holding.includes(true)) {
    let largest = 0
    for (const [node, size] of area.entries())
      if (size > area[largest]) largest = node
    holding[largest] = true
  }

  const found: Release[] = []
  /** A piece wide enough to jam the cutter or be thrown, not a sliver of a few hundredths. */
  const matters = (node: number, move: number) => {
    const diameter = diameterAt(move)
    const [x0, y0, x1, y1] = boxes[node]
    const longest = (Math.max(x1 - x0, y1 - y0) + 1) * cell
    const size = area[node] * cell * cell
    return (
      size >= (diameter * diameter) / 4 && size / longest >= diameter * 0.15
    )
  }
  const free = (node: number, move: number) => {
    if (matters(node, move))
      found.push({ move, area: area[node] * cell * cell, part: partOf[node] })
  }
  const unite = (a: number, b: number, move: number) => {
    if (area[a] && area[b] && !(holding[a] && holding[b])) {
      if (holding[a]) free(b, move)
      else if (holding[b]) free(a, move)
      else free(area[a] < area[b] ? a : b, move)
    }
    const [root, other] = area[a] < area[b] ? [b, a] : [a, b]
    const [box, from] = [boxes[root], boxes[other]]
    boxes[root] = [
      Math.min(box[0], from[0]),
      Math.min(box[1], from[1]),
      Math.max(box[2], from[2]),
      Math.max(box[3], from[3]),
    ]
    parent[other] = root
    area[root] += area[other]
    holding[root] ||= holding[other]
    if (partOf[root] < 0) partOf[root] = partOf[other]
    return root
  }
  for (let at = breaches.length - 1; at >= 0; at--) {
    const { move, cells } = breaches[at]
    const start = at ? breaches[at - 1].cells : 0
    for (let item = start; item < cells; item++) {
      let node = 0
      for (const step of around) {
        const label = labels[through[item] + step]
        if (!label) continue
        const root = find(label)
        if (!node) node = root
        else if (root !== node) node = unite(node, root, move)
      }
      labels[through[item]] = node || create()
    }
    // Counted once all are back, so that a piece is measured as the move left it.
    for (let item = start; item < cells; item++)
      extend(find(labels[through[item]]), through[item])
  }
  return found.reverse()
}

/** Two parts that share material: the piece they share, seen from above. */
function overlaps(solids: readonly Paths[]) {
  return solids.flatMap((paths, later) =>
    solids.slice(0, later).flatMap((other, earlier) => {
      const shared = intersectD(paths, other, FillRule.NonZero)
      const area = shared.reduce((sum, path) => sum + areaD(path), 0)
      return area > 0 ? [{ earlier, later, area, at: shared[0][0] }] : []
    })
  )
}

/**
 * What a compiled program does wrong to its parts and stock, whichever of its operations does it:
 * each kind of problem once per operation and part, at its first line. How deep a cut may go is
 * known for the operations that cut a part only. Pure.
 */
export function checkMaterial(input: MaterialCheckInput): MaterialProblem[] {
  const { segments, setup, parts } = input
  const { stock } = setup
  const frame = contourFrame({ ...setup, stock })
  const { topZ, bottomZ } = frame
  const inWork = (ring: readonly Vec2[]) => ring.map(frame.work)
  const outline = inWork(
    rectCorners({ min: [0, 0], max: [stock.width, stock.depth] })
  )
  const box = boundsOf(outline)
  if (!box || !parts.length) return []
  const cell = materialCell(stock)
  const grid: Grid = {
    x: box.min[0] - 2 * cell,
    y: box.min[1] - 2 * cell,
    cell,
    columns: Math.ceil((box.max[0] - box.min[0]) / cell) + 4,
    rows: Math.ceil((box.max[1] - box.min[1]) / cell) + 4,
  }
  const field = new Float32Array(grid.columns * grid.rows).fill(-Infinity)
  paint(grid, field, pathsOf([outline]), topZ)
  for (const { x, y, width, depth } of stock.cutouts ?? [])
    paint(
      grid,
      field,
      pathsOf([
        inWork(rectCorners({ min: [x, y], max: [x + width, y + depth] })),
      ]),
      -Infinity
    )
  const cutters = input.cutters.map((span) => ({
    span,
    cutter: cutterOf(span),
  }))
  const cutterAt = (move: number) =>
    cutters.find(
      ({ span }) => move >= span.segmentStart && move < span.segmentEnd
    )?.cutter ?? null
  const radii = parts.map(({ startLine, endLine }) => {
    const move = segments.findIndex(
      ({ line, tool }) =>
        line >= startLine && line <= endLine && !isProbeSlot(tool)
    )
    return cutterAt(move)?.radius ?? null
  })
  const { kept, wanted, crowded, surfaces, solids } = drawParts(
    grid,
    parts,
    frame,
    radii
  )

  const problems = new Map<string, MaterialProblem>()
  const report = (
    code: MaterialProblemCode,
    operationId: string,
    line: number,
    at: Point3,
    amount: number,
    part = -1
  ) => {
    const key = `${code}|${operationId}|${part}`
    const known = problems.get(key)
    problems.set(key, {
      code,
      severity: code === "left-over" ? "warning" : "error",
      operationId,
      line: known?.line ?? line,
      lineCount: (known?.lineCount ?? 0) + 1,
      at: known?.at ?? at,
      amount:
        code === "cuts-part"
          ? (known?.amount ?? 0) + amount
          : Math.max(known?.amount ?? 0, amount),
      ...(part >= 0 && { partId: parts[part].operationId }),
    })
  }

  // One part drawn over another hides it from the moves: what they share is found on its own.
  for (const { earlier, later, area, at } of overlaps(solids))
    report(
      "cuts-part",
      parts[later].operationId,
      parts[later].startLine,
      [at.x, at.y, topZ],
      area,
      earlier
    )

  /** The operation a line is in, or the one before it for what stands between two. */
  const operationAt = (line: number) =>
    input.operations.reduce((found, operation) =>
      operation.startLine <= line ? operation : found
    ).operationId
  const solid = bottomZ + HOLDING_THICKNESS
  const through: number[] = []
  const breaches: Breach[] = []
  /** What cut, in order. */
  const steps: { line: number; end: Point3; radius: number }[] = []

  /** Takes away what a move cuts, reporting what it does wrong. */
  const cut = (
    {
      line,
      start,
      end,
      rapid,
      tool,
    }: Pick<GCodeSegment, "line" | "start" | "end" | "rapid" | "tool">,
    cutter: Cutter | null
  ) => {
    if (isProbeSlot(tool)) return
    const lowest = Math.min(start[2], end[2])
    if (lowest >= topZ) return
    const operationId = operationAt(line)
    const owner = parts.find((part) => part.operationId === operationId)
    // Whatever it is, it could be cutting a part.
    if (!cutter) {
      report("unknown-tool", operationId, line, end, tool)
      return
    }
    const { radius } = cutter
    const over = cutterOver(grid, start, end, cutter)

    if (owner) {
      const under = bottomZ - lowest
      if (under > owner.overcut + DEPTH_TOLERANCE) {
        let rows = 0
        sweep(grid, start, end, radius, () => rows++)
        if (rows)
          report(
            "too-deep",
            operationId,
            line,
            start[2] < end[2] ? start : end,
            under
          )
      }
    }
    if (rapid) {
      // In a groove, the cutter brushes its walls: only what stands well inside is hit.
      let hit = 0
      let where: Point3 = end
      const inside = radius - Math.min(WALL_TOLERANCE, radius / 4)
      sweep(grid, start, end, inside, (row, from, to) => {
        for (let column = from; column <= to; column++) {
          const height = field[row * grid.columns + column]
          if (height === -Infinity) continue
          const z = over(row, column)
          const metal = height - Math.max(z, bottomZ)
          if (metal <= DEPTH_TOLERANCE || metal <= hit) continue
          hit = metal
          where = [
            grid.x + (column + 0.5) * cell,
            grid.y + (row + 0.5) * cell,
            height,
          ]
        }
      })
      if (hit) report("rapid-in-stock", operationId, line, where, hit)
    }

    const bites = new Map<number, { cells: number; at: Point3 }>()
    sweep(grid, start, end, radius, (row, from, to) => {
      for (let column = from; column <= to; column++) {
        const index = row * grid.columns + column
        const height = field[index]
        const z = over(row, column)
        if (height <= z) continue
        field[index] = z
        if (height > solid && z <= solid) through.push(index)
        if (!kept[index]) continue
        const { part, z: level } = surfaces[kept[index]]
        const floor = level - DEPTH_TOLERANCE
        if (z >= floor || height < floor) continue
        const bite = bites.get(part)
        if (bite) bite.cells++
        else
          bites.set(part, {
            cells: 1,
            at: [
              grid.x + (column + 0.5) * cell,
              grid.y + (row + 0.5) * cell,
              Math.max(z, bottomZ),
            ],
          })
      }
    })
    for (const [part, bite] of bites)
      report(
        "cuts-part",
        operationId,
        line,
        bite.at,
        bite.cells * cell * cell,
        part
      )
    if (through.length > (breaches.at(-1)?.cells ?? 0)) {
      breaches.push({ move: steps.length, cells: through.length })
      steps.push({ line, end, radius })
    }
  }

  const lifts = [...input.lifts].sort((a, b) => a - b)
  let nextLift = 0
  let lifted = true
  /** Lifts the tool as the lines before one do. */
  const reach = (line: number) => {
    while (nextLift < lifts.length && lifts[nextLift] < line) {
      lifted = true
      nextLift++
    }
  }
  const above = ([x, y]: Point3): Point3 => [x, y, topZ + CLEARANCE]
  const { settles } = input
  let nextSettle = 0
  /**
   * Brings a lifted tool down where the program does so before a line without a segment, at the
   * height the preview thought it still was; `next` is the first move from that line on.
   */
  const settle = (line: number, next: number) => {
    for (; settles[nextSettle]?.line < line; nextSettle++) {
      const down = settles[nextSettle]
      reach(down.line)
      if (!lifted) continue
      lifted = false
      const move = segments[next]?.tool === down.tool ? next : next - 1
      cut(
        { ...down, start: above(down.end) },
        segments[move]?.tool === down.tool ? cutterAt(move) : null
      )
    }
  }
  for (const [move, segment] of segments.entries()) {
    const { line, end } = segment
    settle(line, move)
    reach(line)
    let start = segment.start
    if (lifted) {
      const setsZ =
        Math.abs(end[2] - start[2]) >= 1e-6 ||
        settles[nextSettle]?.line === line
      if (!setsZ) continue
      lifted = false
      start = above(start)
    }
    cut({ ...segment, start }, cutterAt(move))
  }
  settle(Infinity, segments.length)
  const listed = () =>
    [...problems.values()].sort(
      (a, b) =>
        Number(a.severity === "warning") - Number(b.severity === "warning") ||
        a.line - b.line
    )
  // What such a tool leaves cannot be told.
  const found = listed()
  if (found.some(({ code }) => code === "unknown-tool")) return found

  const presses = input.holds.length ? new Uint8Array(field.length) : null
  if (presses)
    for (const ring of input.holds)
      paint(grid, presses, pathsOf([inWork(ring)]), 1)
  for (const { move, area, part } of releases(
    grid,
    field,
    kept,
    surfaces,
    through,
    breaches,
    presses,
    bottomZ,
    (at) => 2 * steps[at].radius
  )) {
    const { line, end } = steps[move]
    report("loose-part", operationAt(line), line, end, area, part)
  }

  /** A part's last line that cuts over a place. */
  const lastLineOver = ({ startLine, endLine }: WantedPart, [x, y]: Point3) => {
    for (let move = segments.length - 1; move >= 0; move--) {
      const { line, start, end, rapid } = segments[move]
      if (rapid || line < startLine || line > endLine) continue
      const [dx, dy] = [end[0] - start[0], end[1] - start[1]]
      const along = (x - start[0]) * dx + (y - start[1]) * dy
      const t = Math.min(1, Math.max(0, along / (dx * dx + dy * dy || 1)))
      const gap = Math.hypot(x - start[0] - t * dx, y - start[1] - t * dy)
      if (gap <= (cutterAt(move)?.radius ?? 0)) return line
    }
    return null
  }
  for (const left of leftOver(
    grid,
    field,
    { wanted, crowded, surfaces },
    parts,
    bottomZ
  )) {
    const part = parts[left.part]
    report(
      left.code,
      part.operationId,
      lastLineOver(part, left.at) ?? part.endLine,
      left.at,
      left.area,
      left.part
    )
  }
  return listed()
}

/**
 * Where each part keeps material it is not to have, and how much; tabs are to be there. A round
 * cutter leaves some in corners, but none where it had room to go.
 */
function leftOver(
  grid: Grid,
  field: Float32Array,
  {
    wanted,
    crowded,
    surfaces,
  }: Pick<ReturnType<typeof drawParts>, "wanted" | "crowded" | "surfaces">,
  parts: readonly WantedPart[],
  bottomZ: number
) {
  const tallies = parts.map(() => ({
    left: 0,
    around: 0,
    uncut: 0,
    forgotten: 0,
    roomy: 0,
    at: null as number | null,
    forgottenAt: null as number | null,
    roomyAt: null as number | null,
    uncutAt: null as number | null,
  }))
  const roomy = new Uint8Array(wanted.length)
  for (const [index, surface] of wanted.entries()) {
    if (!surface || field[index] === -Infinity) continue
    const { part, z, kind } = surfaces[surface]
    const tally = tallies[part]
    const { count, height } = parts[part].tabs
    const tabs = kind === "outline" && count > 0
    if (kind === "outline") tally.around++
    if (tabs && field[index] > z + DEPTH_TOLERANCE) {
      tally.uncut++
      tally.uncutAt ??= index
    }
    if (field[index] <= z + (tabs ? height : 0) + DEPTH_TOLERANCE) continue
    tally.left++
    tally.at ??= index
    if (crowded[index]) continue
    roomy[index] = 1
    tally.roomy++
    tally.roomyAt ??= index
    const above = index - grid.columns
    if (!roomy[index - 1] || !roomy[above] || !roomy[above - 1]) continue
    tally.forgotten++
    tally.forgottenAt ??= index
  }
  const cellArea = grid.cell * grid.cell
  return tallies.flatMap((tally, part) => {
    const attached = tally.uncut > tally.around * TABBED_SHARE
    const cells = tally.left + (attached ? tally.uncut : 0)
    const forgotten =
      tally.forgotten * cellArea >= NOT_CLEARED_AREA ||
      tally.roomy * cellArea >= LEFT_OVER_AREA
    const index = forgotten
      ? (tally.forgottenAt ?? tally.roomyAt)
      : (tally.at ?? tally.uncutAt)
    if (index === null || (!forgotten && cells * cellArea < LEFT_OVER_AREA))
      return []
    const column = index % grid.columns
    const at: Point3 = [
      grid.x + (column + 0.5) * grid.cell,
      grid.y + ((index - column) / grid.columns + 0.5) * grid.cell,
      Math.max(field[index], bottomZ),
    ]
    const code = forgotten ? "not-cleared" : "left-over"
    return [{ code, part, area: cells * cellArea, at } as const]
  })
}
