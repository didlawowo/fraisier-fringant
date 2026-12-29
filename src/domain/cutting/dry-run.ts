import type { FixtureKit } from "../fixtures/fixture-kit"
import { solidOutline } from "../fixtures/solids"
import type { Vec2 } from "../geometry/frame"
import { EPSILON } from "../geometry/millimetres"
import type { Operation } from "../operations/operation"
import type { Plate } from "../plate/plate"
import { workOriginNc } from "../plate/work-origin"
import { fail, ok } from "../primitives"
import type { Point3, Result } from "../primitives"
import { isProbe } from "../tools/tool"
import type { Tool } from "../tools/tool"
import { obstaclePointGap } from "./clearance"
import { contourFrame } from "./contour-frame"
import { contourObstacles } from "./contour-obstacles"
import { boundTool, CLEARANCE_MESSAGES } from "./contour-operation"
import { neighbourObstacles } from "./neighbours"
import { ContourSourceSchema } from "./source"
import type { ContourSource } from "./source"

export type DryRunMark = {
  /** The target of the tip, in bed coordinates. */
  readonly at: Point3
  readonly program: string | null
  readonly reason: string | null
}

export type DryRun = {
  readonly marks: readonly DryRunMark[]
  readonly retract: string
}

function marksOf(shape: ContourSource["shape"]): Vec2[] {
  if (shape.kind === "circle") {
    const {
      center: [x, y],
      radius,
    } = shape
    return [
      [x + radius, y],
      [x, y + radius],
      [x - radius, y],
      [x, y - radius],
    ]
  }
  const {
    min: [x, y],
    max: [u, v],
  } = shape
  return [
    [(x + u) / 2, y],
    [u, (y + v) / 2],
    [(x + u) / 2, v],
    [x, (y + v) / 2],
  ]
}

/** Standalone spindle-off programs for the already mounted contour tool. Work Z must already
 * be established on the machine. Run exactly one mark at a time; it ends at the target. */
export function dryRun(
  plate: Plate,
  operation: Operation,
  tools: readonly Tool[],
  kit: FixtureKit,
  plates: readonly Plate[]
): Result<DryRun> {
  const { source } = operation
  if (
    source.kind !== "contour" ||
    !ContourSourceSchema.safeParse(source).success
  )
    return fail("Invalid contour dimensions.")
  const { stock } = plate.setup
  if (!stock) return fail("The contour needs stock on the plate.")
  const tool = boundTool(operation, source.tool, plate, tools)
  if (!tool || isProbe(tool))
    return fail("Assign a cutting tool to the contour.")
  if (!tool.diameter || !Number.isFinite(tool.diameter) || tool.diameter <= 0)
    return fail("The contour tool has no cutting diameter.")
  const frame = contourFrame({ ...plate.setup, stock })
  const neighbours = neighbourObstacles(plate, plates, kit, frame)
  const own = contourObstacles(plate, kit, frame, [
    plate,
    ...plates.filter((other) => other.id !== plate.id),
  ])
  const obstacles = [...own.obstacles, ...neighbours.obstacles]
  const z = frame.topZ + 2
  const radius = tool.diameter / 2 + source.margin
  const prefix = ["G21 G90 G17 G94", "M5", kit.clearanceRetract]
  const retract = prefix.join("\n")
  const marks = marksOf(source.shape).map((point): DryRunMark => {
    const at = frame.pointOnBed([...point, z])
    const obstacle = obstacles.find(
      (solid) =>
        (solid.heightUnknown || solid.max[2] >= z - EPSILON) &&
        obstaclePointGap(solidOutline(solid), point) <= radius + EPSILON
    )
    if (obstacle) {
      const code = {
        clamp: "hits-clamp",
        screw: "hits-screw",
        other: "hits-obstacle",
      } as const
      return {
        at,
        program: null,
        reason: `${operation.name}: ${CLEARANCE_MESSAGES[code[obstacle.kind]]} Fixture or contour: ${obstacle.name}.`,
      }
    }
    const [x, y] = frame.work(point)
    return {
      at,
      program: [
        ...prefix,
        ...workOriginNc(plate.setup, kit),
        `G0 X${x.toFixed(6)} Y${y.toFixed(6)}`,
        `G1 Z${z.toFixed(6)} F${Math.min(300, source.plungeFeed).toFixed(6)}`,
      ].join("\n"),
      reason: null,
    }
  })
  return ok({ marks, retract })
}

/** Translate the saved stock-local shape by a bed-frame displacement. */
export function nudge(
  plate: Plate,
  source: ContourSource,
  [dx, dy]: Vec2
): Result<ContourSource> {
  if (![dx, dy].every(Number.isFinite))
    return fail("Invalid contour dimensions.")
  const angle = ((plate.setup.stockTurn ?? 0) * Math.PI) / 180
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  const move = ([x, y]: Vec2): [number, number] => [
    x + dx * cos + dy * sin,
    y - dx * sin + dy * cos,
  ]
  const { shape } = source
  const next = {
    ...source,
    shape:
      shape.kind === "circle"
        ? { ...shape, center: move(shape.center) }
        : { ...shape, min: move(shape.min), max: move(shape.max) },
  }
  if (!ContourSourceSchema.safeParse(next).success)
    return fail("Invalid contour dimensions.")
  return ok(next)
}
