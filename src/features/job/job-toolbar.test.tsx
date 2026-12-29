import { screen } from "@testing-library/react"
import { expect, test, vi } from "vitest"
import { renderWithProviders } from "@/test/harness"
import type { JobActions, MachineAction } from "./job-hooks"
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
