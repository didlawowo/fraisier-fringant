import type { ReactNode } from "react"
import { screen } from "@testing-library/react"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { renderWithProviders } from "@/test/harness"
import { JobPage } from "./job-page"

const { seekLine } = vi.hoisted(() => ({ seekLine: vi.fn() }))

vi.mock("react-resizable-panels", () => ({
  useDefaultLayout: () => ({
    defaultLayout: undefined,
    onLayoutChanged: vi.fn(),
  }),
}))

vi.mock("@/components/ui/resizable", () => ({
  ResizablePanelGroup: ({ children }: { children: ReactNode }) => (
    <div>{children}</div>
  ),
  ResizablePanel: ({ children, id }: { children: ReactNode; id: string }) => (
    <div data-testid={id}>{children}</div>
  ),
  ResizableHandle: () => null,
}))

vi.mock("@/app/workspace/workspace-context", () => ({
  useSelectedPlate: () => null,
  useCompiledPlate: () => null,
  useWorkspace: (selector: (state: { tools: never[] }) => unknown) =>
    selector({ tools: [] }),
}))
vi.mock("@/features/job/use-job-view", () => ({
  useJobView: () => ({ kind: "idle" }),
}))
vi.mock("@/features/measure/measure-store", () => ({
  useMeasure: () => null,
  startMeasure: vi.fn(),
  stopMeasure: vi.fn(),
}))
vi.mock("@/features/job/use-camera-survey", () => ({
  useCameraSurvey: () => ({ preview: null }),
}))
vi.mock("@/features/job/use-job-timeline", () => ({
  useJobTimeline: () => ({ seekLine, frames: null, live: false }),
}))
vi.mock("@/features/job/use-cut-prediction", () => ({
  useCutPrediction: () => null,
}))
vi.mock("@/features/job/program-check", () => ({
  useCompiledProgramCheck: () => ({ status: "unavailable", reason: "" }),
  preparedProgram: () => null,
}))
vi.mock("@/features/job/job-view", () => ({
  followTarget: () => null,
  jobSubject: () => null,
}))
vi.mock("@/features/job/job-hooks", () => ({
  useJobActions: () => ({}),
  useRunChecklist: () => ({ blocker: null, ready: false }),
  useRunJob: () => ({ pending: false, start: vi.fn() }),
}))
vi.mock("@/features/job/probe-review", () => ({
  useProbeReview: () => ({
    reason: null,
    verify: vi.fn(),
    consume: vi.fn(),
    request: false,
    discovery: vi.fn(),
    panel: null,
    failed: false,
  }),
}))
vi.mock("@/platform/machine", () => ({
  useFreshTelemetry: () => null,
  useMachineSnapshot: () => ({ connection: { device: null } }),
}))
vi.mock("@/features/prepare/add-operation/probing-picker", () => ({
  useProbingReason: () => null,
}))
vi.mock("@/features/job/job-toolbar", () => ({ JobToolbar: () => null }))
vi.mock("@/features/job/job-stages", () => ({ JobSummary: () => null }))
vi.mock("@/features/job/run-stage-list", () => ({ RunStageList: () => null }))
vi.mock("@/features/device/machine-diagnosis", () => ({
  MachineDiagnosis: () => null,
}))
vi.mock("@/features/measure/measure-panel", () => ({
  MeasurePanel: () => null,
}))
vi.mock("@/features/job/job-viewer", () => ({ JobViewer: () => null }))
vi.mock("@/features/job/job-timeline", () => ({ JobTimelineBar: () => null }))
vi.mock("@/features/job/job-camera", () => ({ JobCamera: () => null }))
vi.mock("@/features/job/cut-facts", () => ({ CutFacts: () => null }))
vi.mock("@/features/job/gcode-listing", () => ({
  GCodeListing: () => <div data-testid="gcode" />,
}))
vi.mock("@/features/job/machine-console", () => ({
  MachineConsole: () => <div data-testid="console" />,
}))

const programKey = "openspindle:job-program-open"
const values = new Map<string, string>()
const storage = {
  getItem: (key: string) => values.get(key) ?? null,
  setItem: (key: string, value: string) => void values.set(key, String(value)),
  removeItem: (key: string) => void values.delete(key),
  clear: () => values.clear(),
  key: (index: number) => [...values.keys()][index] ?? null,
  get length() {
    return values.size
  },
}

beforeEach(() => {
  values.clear()
  vi.stubGlobal("localStorage", storage)
  seekLine.mockClear()
})

afterEach(() => vi.unstubAllGlobals())

test.each(["job", "measure"] as const)(
  "closes G-code and console by default in %s",
  (mode) => {
    renderWithProviders(
      <JobPage
        mode={mode}
        requestedLine={null}
        onRequestedLineShown={vi.fn()}
      />
    )
    expect(screen.queryByTestId("job-program")).not.toBeInTheDocument()
    expect(screen.queryByTestId("gcode")).not.toBeInTheDocument()
    expect(screen.queryByTestId("console")).not.toBeInTheDocument()
  }
)

test("keeps the program panel choice across launches", () => {
  localStorage.setItem(programKey, "true")
  renderWithProviders(
    <JobPage requestedLine={null} onRequestedLineShown={vi.fn()} />
  )
  expect(screen.getByTestId("job-program")).toBeInTheDocument()
  expect(screen.getByTestId("job-code")).toBeInTheDocument()
  expect(screen.getByTestId("console")).toBeInTheDocument()
})

test("a requested line opens the panel and seeks to that line", async () => {
  const shown = vi.fn()
  renderWithProviders(
    <JobPage requestedLine={12} onRequestedLineShown={shown} />
  )
  expect(await screen.findByTestId("job-program")).toBeInTheDocument()
  expect(seekLine).toHaveBeenCalledWith(12)
  expect(shown).toHaveBeenCalledOnce()
  expect(localStorage.getItem(programKey)).toBe("true")
})
