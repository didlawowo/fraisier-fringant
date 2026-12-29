import { Store, useSelector } from "@tanstack/react-store"
import type { Plate } from "@/domain/plate/plate"
import type { Anomaly } from "@/domain/probing/tasks/measure/ingest"
import type { MeasureContext } from "@/domain/probing/tasks/measure/program"
import type { MeasureProgram } from "@/domain/probing/tasks/measure/sequence"
import type { Missing, World } from "@/domain/probing/tasks/measure/world"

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
  readonly id: string
  /** The plates as they were when it was planned (`placementKey`). */
  readonly key: string
  readonly context: MeasureContext
  /** What was known before the first program, and what is by now. */
  readonly start: World
  readonly world: World
  readonly forecast: Forecast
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

export const openMeasure = () =>
  measureStore.setState((state) =>
    // One being planned already follows the plates.
    state && !isEnded(state) ? state : { status: "opening", missing: [] }
  )

export const closeMeasure = () =>
  measureStore.setState((state) => (state?.status === "running" ? state : null))

/** Changes the measure `id`; one replaced or closed since is left alone. */
export function changeMeasure(
  id: string,
  change: (measure: Measure) => Measure
) {
  measureStore.setState((state) =>
    state && state.status !== "opening" && state.id === id
      ? change(state)
      : state
  )
}

/** Starts a planned measure: the user's one approval of every program it runs. */
export const startMeasure = (id: string, connection: string) =>
  changeMeasure(id, (measure) =>
    measure.status === "planned" && measure.next
      ? { ...measure, status: "running", connection, startedAt: Date.now() }
      : measure
  )

/** Ends a running measure for good, with what was found. */
export const stopMeasure = (id: string, stop: MeasureStop) =>
  changeMeasure(id, (measure) =>
    measure.status === "running"
      ? {
          ...measure,
          status: "stopped",
          stop,
          interrupted: measure.next?.plate.id ?? null,
          endedAt: Date.now(),
          next: null,
          sent: false,
        }
      : measure
  )

/** What of the plates a measure relies on: a change to any of it ends the measure. */
export const placementKey = (plates: readonly Plate[]) =>
  JSON.stringify(
    plates.map(({ id, setup }) => [
      id,
      setup.stock,
      setup.stockAnchor,
      setup.stockTurn,
      setup.deviceId,
      setup.anchors?.anchors.map((anchor) => anchor.machinePosition),
      setup.fixtures.map((fixture) => [
        fixture.id,
        fixture.definition.id,
        fixture.definition.kind,
        fixture.definition.model,
        fixture.enabled,
        fixture.position,
        fixture.rotation,
        fixture.fromPhoto === true,
      ]),
    ])
  )
