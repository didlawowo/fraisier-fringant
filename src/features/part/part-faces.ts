import { readPartShape } from "@/domain/cutting/part/shape"
import type { PartFace, PartShape } from "@/domain/cutting/part/source"

type Mesh = Parameters<typeof readPartShape>[0]
type Vector = readonly [number, number, number]

/** The directions a model's six faces look, with Z up and the front towards the user. */
export const FACE_NORMALS: Readonly<Record<PartFace, Vector>> = {
  top: [0, 0, 1],
  bottom: [0, 0, -1],
  front: [0, -1, 0],
  back: [0, 1, 0],
  left: [-1, 0, 0],
  right: [1, 0, 0],
}

export const FACES = Object.keys(FACE_NORMALS) as PartFace[]

const dot = (a: Vector, b: Vector) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/** The face a surface of the model belongs to: the one it looks most towards. */
export const faceTowards = (normal: Vector): PartFace =>
  FACES.reduce((best, face) =>
    dot(FACE_NORMALS[face], normal) > dot(FACE_NORMALS[best], normal)
      ? face
      : best
  )

/** What each face of a model gives a cutter, or why it cannot be cut from there. */
export const readFaces = (mesh: Mesh) =>
  FACES.map((face) => ({ face, reading: readPartShape(mesh, face) }))

export type FaceReading = ReturnType<typeof readFaces>[number]
export type FaceError = Extract<FaceReading["reading"], { ok: false }>["error"]

const footprint = ({ width, depth }: PartShape) => width * depth

/** The face proposed: the one showing the most levels, then the largest; null when none can. */
export function suggestedFace(faces: readonly FaceReading[]): PartFace | null {
  let best: { face: PartFace; shape: PartShape } | null = null
  for (const { face, reading } of faces) {
    if (!reading.ok) continue
    const shape = reading.value
    const more = best ? shape.levels.length - best.shape.levels.length : 1
    if (
      !best ||
      more > 0 ||
      (more === 0 && footprint(shape) > footprint(best.shape) + 1e-6)
    )
      best = { face, shape }
  }
  return best?.face ?? null
}
