import { compareCheck } from "@/domain/probing/tasks/measure/quick-check"
import { targetProgram } from "./reopen"
import { machineToBed } from "@/domain/anchors/stored-anchors"
import type { FixtureKit } from "@/domain/fixtures/fixture-kit"
import type { Plate } from "@/domain/plate/plate"
import type { Point3 } from "@/domain/primitives"
import { contactsOf, ingest } from "@/domain/probing/tasks/measure/ingest"
import type { Anomaly } from "@/domain/probing/tasks/measure/ingest"
import { PROGRAM_LIMIT } from "@/domain/probing/tasks/measure/plan"
import { nextProgram } from "@/domain/probing/tasks/measure/sequence"
import type { World } from "@/domain/probing/tasks/measure/world"
import type { JobState } from "@/machine/contract"
import type { Measure, MeasureStop } from "./measure-store"

/** A job's contacts on the bed, and where its probe met the sensor, or did in an earlier one. */
function onBed(
  job: JobState,
  plate: Plate,
  kit: FixtureKit,
  before: number | null
): { atSensor: number; groups: Point3[][] } | null {
  const sensed = job.measurements.flatMap((each) =>
    each.kind === "touch" && each.target === "tool-sensor"
      ? [each.machine[2]]
      : []
  )
  const atSensor = sensed.at(-1) ?? before
  const { anchors } = plate.setup
  const height = kit.probing?.routineTop
  if (atSensor === null || !anchors?.anchors.length || !height) return null
  const toBed = machineToBed(anchors)
  const groups = job.measurements.flatMap((each) =>
    each.kind === "contacts"
      ? [
          each.contacts.map(([x, y, z]): Point3 => {
            const [bedX, bedY] = toBed([x, y])
            return [bedX, bedY, height(z, atSensor)]
          }),
        ]
      : []
  )
  return { atSensor, groups }
}

export type Progress = {
  /** The pieces with what the routines that are over found, up to the first unexpected one. */
  readonly world: World
  /** How many of the program's routines are over. */
  readonly routines: number
  /** What was not expected in them. */
  readonly anomaly: Anomaly | null
  readonly atSensor: number | null
}

/** When the last of a job's first `routines` routines ended (epoch ms); null before any did. */
export function routineEndedAt(job: JobState, routines: number) {
  const contacts = job.measurements.filter((each) => each.kind === "contacts")
  const last = contacts.slice(0, routines).at(-1)
  return last ? (last.times?.at(-1) ?? last.at) : null
}

/** What the running program's job found so far, from the routines that reported every contact. */
export function progressOf(measure: Measure, job: JobState): Progress {
  const { next, context, world, atSensor } = measure
  const none = { world, routines: 0, anomaly: null, atSensor }
  if (!next) return none
  const found = onBed(job, next.plate, context.kit, atSensor)
  if (!found) return none
  const { shots } = next
  const { groups } = found
  const short = groups.findIndex(
    (group, index) => !shots[index] || group.length < contactsOf(shots[index])
  )
  const routines = short === -1 ? groups.length : short
  const progress = { routines, atSensor: found.atSensor }
  // One routine at a time: what those before an unexpected one found is kept.
  let known = world
  for (let index = 0; index < routines; index += 1) {
    const read = ingest(known, [shots[index]], [groups[index]])
    if (!read.ok) return { ...progress, world: known, anomaly: read.anomaly }
    known = read.world
  }
  return { ...progress, world: known, anomaly: null }
}

/**
 * The measure once its program's job ended: with what the job found and the next program, or
 * ended. After anything but a clean, complete and expected job nothing more runs; the routines
 * that did report all their contacts are kept.
 */
export function afterJob(
  measure: Measure,
  job: JobState,
  outcome: string
): Measure {
  const { next: program, context } = measure
  if (!program) return measure
  const { world, routines, anomaly, atSensor } = progressOf(measure, job)
  const read = [...measure.read, job.id]
  const stopped = (stop: MeasureStop): Measure => ({
    ...measure,
    read,
    world,
    atSensor,
    status: "stopped",
    interrupted: program.plate.id,
    endedAt: Date.now(),
    next: null,
    sent: false,
    stop,
  })
  if (anomaly) return stopped({ code: "anomaly", anomaly })
  const fault = job.error ?? job.faults.at(0)?.message ?? null
  // Stop was pressed and the machine reported nothing else: the probe met nothing unexpected.
  if (outcome === "stopped" && fault === null) return stopped({ code: "user" })
  if (outcome !== "completed" || fault !== null)
    return stopped({ code: "job", message: fault })
  if (atSensor === null) return stopped({ code: "sensor" })
  const { shots } = program
  const groups = job.measurements.filter((each) => each.kind === "contacts")
  if (routines !== shots.length || groups.length !== shots.length)
    return stopped({
      code: "anomaly",
      anomaly: {
        code: "count",
        expected: shots.reduce((sum, shot) => sum + contactsOf(shot), 0),
        found: groups.reduce((sum, group) => sum + group.contacts.length, 0),
      },
    })
  const done = [...measure.done, program]
  let { followUp } = measure
  let next = null
  if (followUp?.kind === "check") {
    const found = onBed(job, program.plate, context.kit, measure.atSensor)
    const result = found && compareCheck(followUp.kept, program, found.groups)
    if (!result || result.length !== 1)
      return stopped({ code: "job", message: null })
    followUp = { ...followUp, results: [...followUp.results, ...result] }
    next = followUp.plan.programs.at(done.length) ?? null
  } else if (done.length < PROGRAM_LIMIT) {
    next =
      followUp?.kind === "target"
        ? targetProgram(context, world, followUp.target)
        : nextProgram(context, world)
  }
  return {
    ...measure,
    read,
    done,
    followUp,
    next,
    sent: false,
    world,
    atSensor,
    status: next ? "running" : "finished",
    endedAt: next ? null : Date.now(),
    touchedAt: routineEndedAt(job, routines),
  }
}
