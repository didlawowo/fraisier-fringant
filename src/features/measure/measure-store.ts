import { Store, useSelector } from "@tanstack/react-store"
import { isProbeToCheck, measureEnded, measureRuns } from "./probe-check"
import type { FollowUp } from "./reopen"
import type { Anomaly } from "@/domain/probing/tasks/measure/ingest"
import type { MeasureContext } from "@/domain/probing/tasks/measure/program"
import type { MeasureProgram } from "@/domain/probing/tasks/measure/sequence"
import type { Missing, World } from "@/domain/probing/tasks/measure/world"

export { placementKey } from "./reopen"

/** Why a measure ended before its end; nothing runs after it until the user starts another. */
export type MeasureStop =
  | { readonly code: "anomaly"; readonly anomaly: Anomaly }
  /** The machine's job did not complete: stopped, failed, lost. */
  | { readonly code: "job"; readonly message: string | null }
  /** The next program did not pass the Run checklist, or could not be sent. */
  | { readonly code: "refused"; readonly reason: string }
  | { readonly code: "changed" | "connection" | "sensor" | "user" }

/** What the programs would be were every piece where the project has it. */
export type Forecast = {
  readonly programs: readonly MeasureProgram[]
  readonly world: World
}

/** A measure ready to run, running or ended. */
export type Measure = {
  readonly status: "planned" | "running" | "finished" | "stopped"
  readonly followUp?: FollowUp
  readonly id: string
  /** The plates as they were when it was planned (`placementKey`). */
  readonly key: string
  readonly context: MeasureContext
  /** What was known before the first program, and what is by now. */
  readonly start: World
  readonly world: World
  readonly forecast: Forecast
  /** Whether the programs after the first are still being worked out. */
  readonly foretelling?: boolean
  /** The program to run now, or that runs; null once there is none. */
  readonly next: MeasureProgram | null
  /** Whether `next` was sent. */
  readonly sent: boolean
  readonly done: readonly MeasureProgram[]
  /** The jobs whose contacts were read. */
  readonly read: readonly string[]
  /** The machine Z the probe met the tool sensor at, which every height is told from. */
  readonly atSensor: number | null
  readonly connection: string | null
  readonly stop: MeasureStop | null
  /**
   * The plate whose piece was being measured when it stopped: with `world` and `context`, what a
   * measure taken up again from there needs.
   */
  readonly interrupted: string | null
  /** When its first program was sent, and when it ended (epoch ms). */
  readonly startedAt: number | null
  readonly endedAt: number | null
  /** When the last routine of its last finished program ended (epoch ms). */
  readonly touchedAt?: number | null
  readonly applied: boolean
}

export type MeasureState =
  /** Asked for: being planned, or waiting for what is missing. */
  | {
      readonly status: "opening"
      readonly missing: readonly Missing[]
    }
  | Measure

/**
 * The bed measure of this window. It outlives the tabs, as the job does, and ends on a result
 * the user applies or closes. Only the Measure tab's launch starts it.
 */
export const measureStore = new Store<MeasureState | null>(null)

export const useMeasure = () => useSelector(measureStore)

const isEnded = ({ status }: MeasureState) =>
  status === "finished" || status === "stopped"

export function openMeasure() {
  if (isProbeToCheck()) return
  measureStore.setState((state) =>
    // One being planned already follows the plates.
    state && !isEnded(state) ? state : { status: "opening", missing: [] }
  )
}

export const closeMeasure = () =>
  measureStore.setState((state) => (state?.status === "running" ? state : null))

/** The plate of the one piece a measure is for; null when it is for all. */
export const onlyPiece = ({ followUp }: Measure) =>
  followUp?.kind === "target" ? followUp.target : null

/**
 * Changes the measure `id`; one replaced or closed since is left alone. However it starts and
 * ends, it does so here, so that no way of ending skips looking at the probe.
 */
export function changeMeasure(
  id: string,
  change: (measure: Measure) => Measure
) {
  const before = measureStore.state
  if (!before || before.status === "opening" || before.id !== id) return
  const after = change(before)
  measureStore.setState(() => after)
  if (after.status === before.status) return
  if (after.status === "running") measureRuns()
  else if (isEnded(after)) measureEnded(after.stop?.code ?? null, before.sent)
}

/** Starts a planned measure: the user's one approval of every program it runs. */
export const startMeasure = (id: string, connection: string) =>
  changeMeasure(id, (measure) =>
    measure.status === "planned" && measure.next && !isProbeToCheck()
      ? { ...measure, status: "running", connection, startedAt: Date.now() }
      : measure
  )

/** Ends a running measure for good, with what was found. */
export const stopMeasure = (id: string, stop: MeasureStop) =>
  changeMeasure(id, (measure) => {
    if (measure.status !== "running") return measure
    return {
      ...measure,
      status: "stopped",
      stop,
      interrupted: measure.next?.plate.id ?? null,
      endedAt: Date.now(),
      next: null,
      sent: false,
    }
  })
