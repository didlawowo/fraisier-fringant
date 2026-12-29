import * as Router from "@tanstack/react-router"
import { screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, beforeEach, expect, test, vi } from "vitest"
import { Tabs } from "@/components/ui/tabs"
import { PanelPage } from "@/features/panel/panel-page"
import { disconnectedSnapshot } from "@/machine/contract"
import type { MachineSnapshot, Telemetry } from "@/machine/contract"
import { Route } from "@/routes/_workspace/panel"
import { renderWithProviders } from "@/test/harness"
import { WorkspaceTabs } from "./workspace-tabs"

let pathname = "/prepare"
let running = false
let measuring = false
let snapshot = disconnectedSnapshot()
const navigate = vi.fn()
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

vi.mock("@/components/ui/tabs", { spy: true })
vi.mock("@/platform/machine", () => ({
  useMachineSnapshot: () => snapshot,
}))
vi.mock("@/features/job/use-job-view", () => ({
  useJobView: () =>
    running ? { kind: "running", session: {} } : { kind: "idle" },
}))
vi.mock("@/features/measure/measure-store", () => ({
  useMeasure: () => (measuring ? { status: "running" } : null),
}))

beforeEach(() => {
  measuring = false
  running = false
  snapshot = disconnectedSnapshot()
  values.clear()
  navigate.mockClear()
  vi.stubGlobal("localStorage", storage)
})

afterEach(() => vi.unstubAllGlobals())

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

test("Machine and Panel keep their routes in the machine menu", async () => {
  pathname = "/prepare"
  const user = userEvent.setup()
  renderWithProviders(<WorkspaceTabs />)
  expect(screen.getAllByRole("tab")).toHaveLength(3)
  expect(screen.queryByRole("tab", { name: "Device" })).not.toBeInTheDocument()
  expect(screen.queryByRole("tab", { name: "Panel" })).not.toBeInTheDocument()

  await user.click(screen.getByRole("button", { name: "Device: Disconnected" }))
  await user.click(await screen.findByRole("menuitem", { name: "Panel" }))
  expect(navigate).toHaveBeenCalledWith({ to: "/panel" })
  expect(Router.createFileRoute).toHaveBeenCalledWith("/_workspace/panel")
  expect(Route.options.component).toBe(PanelPage)

  await user.click(screen.getByRole("button", { name: "Device: Disconnected" }))
  await user.click(await screen.findByRole("menuitem", { name: "Device" }))
  expect(navigate).toHaveBeenCalledWith({ to: "/device" })
})

test("uses the URL, falls back to Prepare and marks a running job", () => {
  pathname = "/panel"
  running = true
  const { rerender } = renderWithProviders(<WorkspaceTabs />)
  expect(screen.getByRole("tablist", { name: "Workspace" })).toBeInTheDocument()
  expect(
    screen.queryByRole("tab", { name: "Panel", selected: true })
  ).not.toBeInTheDocument()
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
  select("device")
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

test("shows the reported state and simulator, and keeps the program choice", async () => {
  const user = userEvent.setup()
  const now = Date.now()
  const device = {
    name: "Z1 simulator",
    host: "127.0.0.1",
    port: 2222,
    model: "Z1",
  }
  snapshot = {
    ...disconnectedSnapshot(),
    connection: {
      ...disconnectedSnapshot().connection,
      status: "connected",
      device,
    },
    telemetry: { receivedAt: now, state: "Run" } as Telemetry,
  } satisfies MachineSnapshot
  renderWithProviders(<WorkspaceTabs />)
  expect(
    screen.getByRole("button", { name: "Device: Run" })
  ).toBeInTheDocument()
  expect(screen.getByText("Simulator")).toBeInTheDocument()

  await user.click(screen.getByRole("button", { name: "Advanced" }))
  await user.click(
    await screen.findByRole("menuitemcheckbox", { name: "G-code and console" })
  )
  expect(localStorage.getItem("openspindle:job-program-open")).toBe("true")
})
