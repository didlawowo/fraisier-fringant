import { z } from "zod"
import {
  COORDINATE_LIMIT,
  CoordinateSchema,
  EntityIdSchema,
  ToolNumberSchema,
} from "../../primitives"

const point = z.tuple([CoordinateSchema, CoordinateSchema])
const length = z.number().positive().max(COORDINATE_LIMIT)
const nonnegative = z.number().nonnegative().max(COORDINATE_LIMIT)
const rate = z.number().min(0.000001).max(10_000_000)

/** A closed polygon without a repeated last point: anticlockwise around metal, clockwise around a hole. */
const RingSchema = z.array(point).min(3).max(20_000)

/** What faces the cutter at one depth: the flat areas `depth` below the part's highest face. */
export const PartLevelSchema = z.strictObject({
  depth: nonnegative,
  rings: z.array(RingSchema).min(1).max(1_000),
})

/**
 * A part a straight cutter makes from one side: flat levels, vertical walls. Millimetres, seen
 * from the cutter as the part lies in the stock, from the centre of its box. A hole that no
 * level covers goes through.
 */
export const PartShapeSchema = z.strictObject({
  width: length,
  depth: length,
  height: length,
  levels: z
    .array(PartLevelSchema)
    .min(1)
    .max(50)
    .refine(
      (levels) =>
        levels[0]?.depth === 0 &&
        levels.every(
          ({ depth }, index) => !index || depth > levels[index - 1].depth
        ),
      "The levels go down from the part's highest face, at depth 0."
    ),
})

/** The side of the model turned to the cutter, and the model's box it was read from. */
export const PartFaceSchema = z.enum([
  "top",
  "bottom",
  "front",
  "back",
  "left",
  "right",
])

/**
 * A model cut out of the stock. The project keeps the shape, so it opens, compiles and runs
 * without the model's file. `position` is the part's centre from the stock's minimum corner
 * before rotation, as a contour's; `rotation` turns it anticlockwise, in degrees.
 */
export const PartSourceSchema = z.strictObject({
  kind: z.literal("part"),
  model: z.strictObject({
    id: EntityIdSchema.nullable(),
    name: z.string().max(200),
    face: PartFaceSchema,
  }),
  shape: PartShapeSchema,
  position: point,
  rotation: z.number().min(-360).max(360),
  overcut: nonnegative,
  depthPerPass: length,
  safeHeight: length,
  cutFeed: rate,
  plungeFeed: rate,
  spindleSpeed: z.number().min(0.000001).max(1_000_000),
  tabs: z.strictObject({
    count: z.int().nonnegative().max(1_000),
    width: nonnegative,
    height: nonnegative,
  }),
  margin: length,
  tool: ToolNumberSchema,
})

export type PartShape = z.infer<typeof PartShapeSchema>
export type PartFace = z.infer<typeof PartFaceSchema>
export type PartSource = z.infer<typeof PartSourceSchema>
