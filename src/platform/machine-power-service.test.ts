import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { log } from "../../electron/main/diagnostics/log"
import { homeAssistant } from "../../electron/main/power/home-assistant"
import { MachinePowerService } from "../../electron/main/power/machine-power-service"
import { disconnectedSnapshot } from "@/machine/contract"
import type { MachineSnapshot } from "@/machine/contract"

const TOKEN = "a-secret-token"
const ADDRESS = "http://homeassistant.local:8123"
const OUTLET = "switch.workshop"
const LOST = "network lost"

type Request = { readonly url: string; readonly init: RequestInit }

/** A Home Assistant with one outlet; `fail` breaks the requests it matches. */
function fakeServer() {
  const server = {
    state: "on",
    requests: [] as Request[],
    fail: (_request: string): Response | null | "lost" => null,
    commands: () =>
      server.requests
        .filter(({ init }) => init.method === "POST")
        .map(({ url }) => url.split("/").at(-1)),
  }
  const entity = () => ({
    entity_id: OUTLET,
    state: server.state,
    attributes: { friendly_name: "Workshop" },
  })
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => {
    server.requests.push({ url, init })
    const failure = server.fail(`${init.method} ${url}`)
    if (failure === "lost") throw new TypeError(LOST)
    if (failure) return failure
    if (url.endsWith("turn_on")) server.state = "on"
    if (url.endsWith("turn_off")) server.state = "off"
    if (init.method === "POST") return Response.json([])
    return Response.json(url.endsWith("/api/states") ? [entity()] : entity())
  })
  return server
}

function service(machine: () => MachineSnapshot = disconnectedSnapshot) {
  let now = 0
  let settings: string | null = null
  let secret: string | null = null
  const slept: number[] = []
  const power = new MachinePowerService({
    settings: {
      read: () => {
        if (settings === null) throw new Error("No file")
        return settings
      },
      write: async (text) => void (settings = text),
      clear: async () => void (settings = null),
    },
    secret: {
      load: async () => secret,
      save: async (text) => {
        secret = text
        return true
      },
      clear: async () => void (secret = null),
    },
    provider: homeAssistant,
    machine,
    keepAwake: () => {},
    now: () => now,
    sleep: async (ms) => {
      slept.push(ms)
      now += ms
    },
  })
  return { power, slept, settings: () => settings }
}

const logged = vi.fn()
let server: ReturnType<typeof fakeServer>

beforeEach(() => {
  server = fakeServer()
  for (const level of ["error", "warn", "info", "debug"] as const)
    vi.spyOn(log, level).mockImplementation(logged)
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  logged.mockClear()
})

async function configured(machine?: () => MachineSnapshot) {
  const made = service(machine)
  await made.power.configure({
    address: ADDRESS,
    token: TOKEN,
    outletId: OUTLET,
  })
  server.requests.length = 0
  return made
}

describe("the machine's outlet", () => {
  test("a restart turns it off, waits 10 s and turns it on, each once", async () => {
    const { power, slept } = await configured()
    await expect(
      power.run({ action: "restart", acceptUnknown: true })
    ).resolves.toMatchObject({ result: "done", state: "on" })
    expect(server.commands()).toEqual(["turn_off", "turn_on"])
    expect(slept).toEqual([10_000])
  })

  test("the network lost once it is off leaves it off, said so, and Turn on works after", async () => {
    const { power } = await configured()
    // The reading that confirms it is off still gets through.
    let reads = 0
    server.fail = (request) => {
      if (server.state === "on") return null
      if (request.startsWith("GET") && reads++ === 0) return null
      return "lost"
    }
    const outcome = await power.run({ action: "restart", acceptUnknown: true })
    expect(outcome).toMatchObject({ result: "left-off", state: null })
    expect(power.snapshot()).toMatchObject({ step: null, outcome })
    expect(server.commands()).toEqual(["turn_off", "turn_on"])

    server.fail = () => null
    await expect(
      power.run({ action: "on", acceptUnknown: false })
    ).resolves.toMatchObject({ result: "done", state: "on" })
  })

  test("a restart whose off is not confirmed stops there", async () => {
    const { power } = await configured()
    server.fail = (request) =>
      request.startsWith("POST") ? new Response("", { status: 500 }) : null
    await expect(
      power.run({ action: "restart", acceptUnknown: true })
    ).resolves.toMatchObject({ result: "unconfirmed", state: "on" })
    expect(server.commands()).toEqual(["turn_off"])
  })

  test("a running job refuses off and restart, whatever the page accepted", async () => {
    const { power } = await configured(
      () =>
        ({
          ...disconnectedSnapshot(),
          connection: { status: "connected", device: { host: "z1.local" } },
          job: { phase: "running" },
        }) as unknown as MachineSnapshot
    )
    for (const action of ["off", "restart"] as const)
      await expect(
        power.run({ action, acceptUnknown: true })
      ).rejects.toMatchObject({ code: "BUSY" })
    expect(server.requests).toEqual([])
  })

  test("an unknown state needs the user's word", async () => {
    const { power } = await configured()
    await expect(
      power.run({ action: "off", acceptUnknown: false })
    ).rejects.toMatchObject({ code: "CONFLICT" })
    expect(server.requests).toEqual([])
  })

  test("one command runs at a time", async () => {
    const { power } = await configured()
    const first = power.run({ action: "restart", acceptUnknown: true })
    await expect(
      power.run({ action: "on", acceptUnknown: true })
    ).rejects.toMatchObject({ code: "BUSY" })
    await first
  })
})

describe("the access token", () => {
  test("is neither returned, nor logged, nor kept with the settings", async () => {
    const { power, settings } = await configured()
    server.fail = () => new Response("", { status: 401 })
    await power.refresh()
    server.fail = () => "lost"
    const outcome = await power.run({ action: "off", acceptUnknown: true })
    expect(logged).toHaveBeenCalled()
    const seen = JSON.stringify([
      power.snapshot(),
      outcome,
      settings(),
      logged.mock.calls,
    ])
    expect(seen).not.toContain(TOKEN)
    expect(JSON.stringify(logged.mock.calls)).not.toContain("homeassistant")
  })

  test("goes to no other server than its own", async () => {
    const { power } = await configured()
    await expect(
      power.list({ address: "http://other.local:8123", token: null })
    ).rejects.toMatchObject({ code: "PERMISSION_DENIED" })
    expect(server.requests).toEqual([])
  })

  test("does not follow a redirection", async () => {
    const { power } = service()
    server.fail = () =>
      new Response(null, {
        status: 302,
        headers: { Location: "http://other.local/" },
      })
    await expect(
      power.list({ address: ADDRESS, token: TOKEN })
    ).rejects.toThrow("redirects to another address")
    expect(server.requests).toHaveLength(1)
    expect(server.requests[0].init.redirect).toBe("manual")
  })
})
