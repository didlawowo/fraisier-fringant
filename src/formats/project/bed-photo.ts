import { z } from "zod"

/** The most cells a saved photo has along a side: a bed of 2 m at half a millimetre a cell. */
const MAX_CELLS = 4096
/** The longest PNG a project holds, in base64 characters. */
const MAX_IMAGE = 24 * 1024 * 1024

const PointSchema = z.tuple([z.number(), z.number()])

/**
 * The bed's photo as a project keeps it: the bed area it covers, its cells and the picture as a
 * PNG in base64. It places nothing: what was measured is in the plates.
 */
export const ProjectBedPhotoSchema = z.strictObject({
  area: z.strictObject({ min: PointSchema, max: PointSchema }),
  columns: z.int().positive().max(MAX_CELLS),
  rows: z.int().positive().max(MAX_CELLS),
  image: z
    .string()
    .max(MAX_IMAGE)
    .regex(/^[A-Za-z\d+/]+={0,2}$/, "Invalid photo data."),
})
export type ProjectBedPhoto = z.infer<typeof ProjectBedPhotoSchema>
