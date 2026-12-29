import { z } from "zod"
import {
  COORDINATE_LIMIT,
  CoordinateSchema,
  ToolNumberSchema,
} from "../primitives"

const point = z.tuple([CoordinateSchema, CoordinateSchema])
const length = z.number().positive().max(COORDINATE_LIMIT)
const nonnegative = z.number().nonnegative().max(COORDINATE_LIMIT)

export const ContourShapeSchema = z
  .discriminatedUnion("kind", [
    z.strictObject({
      kind: z.literal("circle"),
      center: point,
      radius: length,
    }),
    z.strictObject({
      kind: z.literal("rectangle"),
      min: point,
      max: point,
      cornerRadius: nonnegative.optional(),
    }),
  ])
  .refine(
    (shape) =>
      shape.kind === "circle" ||
      (shape.max[0] > shape.min[0] &&
        shape.max[1] > shape.min[1] &&
        (shape.cornerRadius ?? 0) <=
          Math.min(shape.max[0] - shape.min[0], shape.max[1] - shape.min[1]) /
            2),
    "Invalid contour dimensions."
  )

/** All dimensions are local to the unturned stock; its height and tool diameter are live. */
export const ContourSourceSchema = z.strictObject({
  kind: z.literal("contour"),
  shape: ContourShapeSchema,
  keep: z.enum(["inside", "outside"]),
  overcut: nonnegative,
  depthPerPass: length,
  safeHeight: length,
  cutFeed: z.number().min(0.000001).max(10_000_000),
  plungeFeed: z.number().min(0.000001).max(10_000_000),
  spindleSpeed: z.number().min(0.000001).max(1_000_000),
  tabs: z.strictObject({
    count: z.int().nonnegative().max(100_000),
    width: nonnegative,
    height: nonnegative,
  }),
  margin: length,
  tool: ToolNumberSchema,
})

export type ContourSource = z.infer<typeof ContourSourceSchema>
