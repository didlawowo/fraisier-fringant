import { z } from "zod"
import { CheckpointSchema } from "@/domain/probing/tasks/measure/checkpoint"
import { EntityIdSchema } from "@/domain/primitives"
import type { ProjectProfile } from "@/domain/workspace/project-profile"

export const MeasureRecordSchema = z.strictObject({
  checkpoint: CheckpointSchema,
  ball: z.number().positive(),
  target: EntityIdSchema.optional(),
})
export type MeasureRecord = z.infer<typeof MeasureRecordSchema>

// A reading belongs to the project, outside the undo history of edits to its geometry.
// Opening another file creates a fresh profile even for identical plate ids.
const records = new WeakMap<ProjectProfile, MeasureRecord>()
export const recordOf = (profile: ProjectProfile) => records.get(profile)
export function keepRecord(profile: ProjectProfile, record: MeasureRecord) {
  records.set(profile, record)
  for (const listener of listeners) listener()
}

const listeners = new Set<() => void>()
export function watchRecord(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}
