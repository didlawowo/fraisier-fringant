import { screen } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { renderWithProviders } from "@/test/harness"
import type { MeasureState } from "@/features/measure/measure-store"
import type { JobActions, MachineAction } from "./job-hooks"
import { tabJob } from "./job-phase"
import type { JobView } from "./job-view"
import { JobToolbar } from "./job-toolbar"

const idleAction: MachineAction = {
  reason: null,
  pending: false,
  run: vi.fn(),
}

const actions: JobActions = {
  pause: idleAction,
  resume: idleAction,
  confirmToolChange: idleAction,
  stop: idleAction,
  dismiss: idleAction,
}

test("Cut is told of a measure under way and can stop it, during a program and between two", () => {
  const measure = { status: "running", id: "m" } as MeasureState
  const during = {
    kind: "running",
    session: { measure: "m" },
  } as unknown as JobView
  for (const state of [measure, null])
    expect(tabJob("job", during, state)).toEqual({
      view: { kind: "idle" },
      elsewhere: during,
      measuring: true,
    })
  expect(tabJob("job", { kind: "idle" }, measure).measuring).toBe(true)
})

test("keeps Cut disabled with its reason and Stop available between measure programs", () => {
  renderWithProviders(
    <JobToolbar
      view={{ kind: "idle" }}
      actions={actions}
      run={{
        reason: "A measure is running",
        pending: false,
        run: vi.fn(),
      }}
      between={{ label: "Stop measuring", run: vi.fn() }}
      keepTool={null}
    />
  )

  expect(screen.getByRole("button", { name: "Run" })).toBeDisabled()
  expect(screen.getByRole("button", { name: "Stop measuring" })).toBeEnabled()
  expect(screen.getByRole("alert")).toHaveTextContent("A measure is running")
})
