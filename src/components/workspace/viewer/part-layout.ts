/**
 * How a part cut from a model is drawn on its stock and moved there, without any 3D object:
 * its flat areas, the cutter's path around it, the handle that turns it, and what a drag makes
 * of it. Millimetres; drawings are from the part's centre, before it is turned.
 */
import {
  EndType,
  FillRule,
  JoinType,
  areaD,
  differenceD,
  inflatePathsD,
  unionD,
} from "clipper2-ts"
import type { PathsD } from "clipper2-ts"
import type { PartShape, PartSource } from "@/domain/cutting/part/source"
import type { Vec2 } from "@/domain/geometry/frame"

type Pose = Pick<PartSource, "position" | "rotation">

/** An area with its holes. */
export type PartArea = {
  readonly outline: readonly Vec2[]
  readonly holes: readonly (readonly Vec2[])[]
}

export type PartDrawing = {
  /** From the highest level to the deepest, each with how deep it lies: 0 on top, 1 lowest. */
  readonly levels: readonly {
    readonly sunk: number
    readonly areas: readonly PartArea[]
  }[]
  /** What the cutter takes away around the part and in its holes. */
  readonly path: readonly PartArea[]
  /** Where the handle that turns the part is, on the side of its back. */
  readonly handle: Vec2
  readonly handleRadius: number
}

const HANDLE_GAP = 5
const HANDLE_RADIUS = 2.5
/** A press this near the handle takes it. */
const HANDLE_REACH = 1.6
/** Turning stops at quarter turns within this many degrees. */
const QUARTER_CATCH = 4

const paths = (rings: readonly (readonly Vec2[])[]): PathsD =>
  rings.map((ring) => ring.map(([x, y]) => ({ x, y })))

const ringsOf = (area: PathsD): Vec2[][] =>
  area.map((path) => path.map(({ x, y }): Vec2 => [x, y]))

const inside = ([x, y]: Vec2, ring: readonly Vec2[]) => {
  let within = false
  ring.forEach(([ax, ay], index) => {
    const [bx, by] = ring[(index + 1) % ring.length]
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax)
      within = !within
  })
  return within
}

/** Rings as areas: each hole goes to the smallest outline around it. */
function areasOf(area: PathsD): PartArea[] {
  const outlines = area
    .filter((path) => areaD(path) > 0)
    .sort((a, b) => areaD(a) - areaD(b))
  const found = ringsOf(outlines).map((outline) => ({
    outline,
    holes: [] as Vec2[][],
  }))
  for (const hole of ringsOf(area.filter((path) => areaD(path) < 0)))
    found.find(({ outline }) => inside(hole[0], outline))?.holes.push(hole)
  return found
}

/** The whole part seen from the cutter: its outline and its through-holes. */
const silhouette = (shape: PartShape) =>
  unionD(
    paths(shape.levels.flatMap(({ rings }) => rings)),
    [],
    FillRule.NonZero,
    5
  )

export function partDrawing(
  shape: PartShape,
  diameter: number | null
): PartDrawing {
  const whole = silhouette(shape)
  const deepest = Math.max(...shape.levels.map(({ depth }) => depth))
  const path = diameter
    ? differenceD(
        inflatePathsD(
          whole.filter((ring) => areaD(ring) > 0),
          diameter,
          JoinType.Round,
          EndType.Polygon,
          2,
          4,
          0.02
        ),
        whole,
        FillRule.NonZero,
        5
      )
    : []
  return {
    levels: shape.levels.map(({ depth, rings }) => ({
      sunk: deepest ? depth / deepest : 0,
      areas: areasOf(paths(rings)),
    })),
    path: areasOf(path),
    handle: [0, shape.depth / 2 + (diameter ?? 0) + HANDLE_GAP + HANDLE_RADIUS],
    handleRadius: HANDLE_RADIUS,
  }
}

const turned = ([x, y]: Vec2, degrees: number): Vec2 => {
  const angle = (degrees * Math.PI) / 180
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  return [x * cos - y * sin, x * sin + y * cos]
}

/** A point of the stock from the part's centre, before the part is turned. */
const onPart = ({ position, rotation }: Pose, [x, y]: Vec2): Vec2 =>
  turned([x - position[0], y - position[1]], -rotation)

/** A point of the part where it lies in the stock. */
export function onStock({ position, rotation }: Pose, point: Vec2): Vec2 {
  const [x, y] = turned(point, rotation)
  return [x + position[0], y + position[1]]
}

export type PartGrab = "move" | "turn"

/** What a press on the stock takes hold of: the handle, the part or its path, else nothing. */
export function partGrab(
  pose: Pose,
  { handle, handleRadius, levels, path }: PartDrawing,
  at: Vec2
): PartGrab | null {
  const point = onPart(pose, at)
  if (
    Math.hypot(point[0] - handle[0], point[1] - handle[1]) <=
    handleRadius * HANDLE_REACH
  )
    return "turn"
  // A press in a hole takes the part too: only its outlines count.
  const areas = [...levels.flatMap((level) => level.areas), ...path]
  return areas.some(({ outline }) => inside(point, outline)) ? "move" : null
}

const hundredths = (value: number) => Number(value.toFixed(2)) + 0

/** The angle from -180, excluded, to 180. */
const halfTurns = (degrees: number) => {
  const rest = ((degrees % 360) + 360) % 360
  return rest > 180 ? rest - 360 : rest
}

function caught(degrees: number) {
  const quarter = Math.round(degrees / 90) * 90
  return Math.abs(degrees - quarter) <= QUARTER_CATCH
    ? quarter
    : Math.round(degrees)
}

/** Where a drag from one point of the stock to another leaves a part. */
export function draggedPart(
  source: PartSource,
  grab: PartGrab,
  from: Vec2,
  to: Vec2
): PartSource {
  const [x, y] = source.position
  if (grab === "move")
    return {
      ...source,
      position: [
        hundredths(x + to[0] - from[0]),
        hundredths(y + to[1] - from[1]),
      ],
    }
  const angle = (point: Vec2) =>
    (Math.atan2(point[1] - y, point[0] - x) * 180) / Math.PI
  return {
    ...source,
    rotation: halfTurns(caught(source.rotation + angle(to) - angle(from))),
  }
}

export const samePose = (a: Pose, b: Pose) =>
  a.rotation === b.rotation &&
  a.position[0] === b.position[0] &&
  a.position[1] === b.position[1]
