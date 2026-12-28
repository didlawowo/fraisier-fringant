import { readFileSync } from "node:fs"
import { z } from "zod"
import type {
  Pose,
  Segment,
} from "../../../src/domain/probing/tasks/scan/geometry.ts"
import { sensor } from "./contact.ts"

const point = z.tuple([z.number(), z.number(), z.number()])
const SceneSchema = z
  .array(
    z.object({
      name: z.string(),
      /** Machine X and Y, and the machine Z the wired probe would meet it at. */
      min: point,
      max: point,
      /** About its middle, radians counterclockwise. */
      rotation: z.number().default(0),
      material: z.enum(["stock", "clamp", "support", "brass"]).default("stock"),
    })
  )
  .min(1)

/** Where the probe's tip meets something between two machine positions; null when nothing does. */
export type Sense = (from: Pose, to: Pose, kind: Segment["kind"]) => Touched
export type Touched = {
  readonly at: Pose
  readonly name: string
  /** Whether something other than the ball touched, which breaks a probe. */
  readonly body: boolean
} | null

const RADIUS = 1
/** Makera's 3D probe about its ball's centre, as its library shape draws it: its body, squared. */
const BODY = { half: 8.85 / Math.SQRT2, from: 12.2, to: 60 }
const part = (name: string, half: number, from: number, to: number) => ({
  name,
  min: [-half, -half, from] as const,
  max: [half, half, to] as const,
})

/**
 * What truly stands on the bed (`--scene`), whatever the app says of it: the 3D probe's
 * routines then meet these boxes, with its ball and its body. `lift` is how much higher the tip
 * reads than the wired probe on the same surface.
 */
export function readScene(path: string) {
  const solids = SceneSchema.parse(JSON.parse(readFileSync(path, "utf8")))
  return (lift: number): Sense => {
    const body = part("Body", BODY.half, BODY.from, BODY.to)
    const feel = sensor(
      {
        travel: part("Travel", 1000, -1000, 1000),
        start: [0, 0, 0],
        radius: RADIUS,
        parts: {
          stem: part("Stem", 0.35, 0.95, BODY.from),
          body,
          holder: body,
          cable: body,
        },
      },
      solids
    )
    const centre = ([x, y, tip]: Pose): Pose => [x, y, tip - lift + RADIUS]
    return (from, to, kind) => {
      const { at, hit } = feel({ from: centre(from), to: centre(to), kind }, 0)
      if (!hit) return null
      return {
        at: [at[0], at[1], at[2] - RADIUS + lift],
        name: hit,
        body: hit.includes(" · "),
      }
    }
  }
}
