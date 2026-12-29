import * as Router from "@tanstack/react-router"
import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, expect, test, vi } from "vitest"
import { Tabs } from "@/components/ui/tabs"
import { PanelPage } from "@/features/panel/panel-page"
import { Route } from "@/routes/_workspace/panel"
import { renderWithProviders } from "@/test/harness"
import { disconnectedSnapshot } from "@/machine/contract"
import { MachineMenu } from "./machine-menu"
import { WorkspaceTabs } from "./workspace-tabs"

let pathname = "/prepare"
let running = false
let measuring = false
const navigate = vi.fn()
vi.mock("@/components/ui/tabs", { spy: true })
vi.mock("@/platform/machine", () => ({
  useMachineSnapshot: () => ({
    ...disconnectedSnapshot(),
    job: running ? { phase: "running" } : null,
  }),
}))
vi.mock("@/features/measure/measure-store", () => ({
  useMeasure: () => (measuring ? { status: "running" } : null),
}))

beforeEach(() => {
  measuring = false
})
vi.mock("@tanstack/react-router", async (importOriginal) => {
  const router = await importOriginal<typeof Router>()
  return {
    ...router,
    createFileRoute: vi.fn(router.createFileRoute),
    useLocation: ({
      select,
    }: {
      select: (location: { pathname: string }) => string
    }) => select({ pathname }),
    useNavigate: () => navigate,
  }
})

test("the machine menu opens the workspace route registered for PanelPage", async () => {
  pathname = "/prepare"
  running = false
  navigate.mockClear()
  renderWithProviders(<MachineMenu />)
  await userEvent.click(
    screen.getByRole("button", { name: "No machine connected" })
  )
  await userEvent.click(await screen.findByRole("menuitem", { name: "Panel" }))
  expect(navigate).toHaveBeenCalledWith({ to: "/panel" })
  expect(Router.createFileRoute).toHaveBeenCalledWith("/_workspace/panel")
  expect(Route.options.component).toBe(PanelPage)
})

test("uses the URL, falls back to Prepare and marks a running job", () => {
  pathname = "/panel"
  running = true
  navigate.mockClear()
  const { rerender } = renderWithProviders(<WorkspaceTabs />)
  expect(screen.getByRole("tablist", { name: "Workspace" })).toBeInTheDocument()
  expect(screen.getAllByRole("tab")).toHaveLength(3)
  expect(screen.queryByRole("tab", { selected: true })).toBeNull()
  expect(
    screen.getByRole("tab", { name: /^Cut\s*\(running\)$/ })
  ).toBeInTheDocument()
  pathname = "/unknown"
  running = false
  rerender(<WorkspaceTabs />)
  expect(
    screen.getByRole("tab", { name: "Prepare", selected: true })
  ).toBeInTheDocument()
  expect(screen.getByRole("tab", { name: "Cut" })).toBeInTheDocument()
  const select = vi.mocked(Tabs).mock.lastCall![0].onValueChange as (
    value: string
  ) => void
  select("unknown")
  expect(navigate).not.toHaveBeenCalled()
})

test("marks Measure instead of Cut while a measure is running", () => {
  pathname = "/prepare"
  running = true
  measuring = true
  renderWithProviders(<WorkspaceTabs />)
  expect(
    screen.getByRole("tab", { name: /^Measure\s*\(running\)$/ })
  ).toBeInTheDocument()
  expect(screen.getByRole("tab", { name: "Cut" })).toBeInTheDocument()
})
