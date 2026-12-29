import type { MeasureState } from "@/features/measure/measure-store"
import type { ActiveJobView, JobView } from "./job-view"

/** The workspace tabs that run something on the machine. */
export type JobPhaseTab = "job" | "measure"

const IDLE: JobView = { kind: "idle" }

/** The tab a job belongs to; one this window did not start is Cut's. */
const tabOf = (view: ActiveJobView): JobPhaseTab =>
  view.session?.measure === undefined ? "job" : "measure"

/** What one tab shows of the machine's job. */
export type TabJob = {
  /** The tab's own job; idle while the machine runs the other tab's. */
  readonly view: JobView
  /** The other tab's job while it is under way: this tab only offers to stop it. */
  readonly elsewhere: ActiveJobView | null
  /** Whether a bed measure is under way, between two of its programs too: Cut must not run. */
  readonly measuring: boolean
}

/** Pure: each tab shows its own job, and both can always stop what the machine does. */
export function tabJob(
  tab: JobPhaseTab,
  view: JobView,
  measure: MeasureState | null
): TabJob {
  const running = measure?.status === "running"
  if (view.kind === "idle") return { view, elsewhere: null, measuring: running }
  const own = tabOf(view) === tab
  const active = view.kind !== "ended"
  const measuring = running || (active && tabOf(view) === "measure")
  if (!own) return { view: IDLE, elsewhere: active ? view : null, measuring }
  // An ended program gives way to the next one, and to a new measure or none.
  const past =
    tab === "measure" &&
    !active &&
    (!measure ||
      measure.status === "opening" ||
      view.session?.measure !== measure.id ||
      (running && measure.next !== null))
  return { view: past ? IDLE : view, elsewhere: null, measuring }
}

/** The tab to follow what runs, or what ended last, on; null without a job. */
export function followedTab(
  view: JobView,
  measure: MeasureState | null
): JobPhaseTab | null {
  if (measure?.status === "running") return "measure"
  return view.kind === "idle" ? null : tabOf(view)
}

/** Whether something is under way, a measure between two of its programs included. */
export const isUnderWay = (view: JobView, measure: MeasureState | null) =>
  measure?.status === "running" ||
  (view.kind !== "idle" && view.kind !== "ended")
