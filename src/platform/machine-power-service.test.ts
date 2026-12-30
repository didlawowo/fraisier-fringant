import { afterEach, beforeEach, describe, expect, test, vi } from "vitest"
import { log } from "../../electron/main/diagnostics/log"
import { homeAssistant } from "../../electron/main/power/home-assistant"
import {
  MachinePowerService,
  SETTLE_MS,
} from "../../electron/main/power/machine-power-service"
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

const jobRunning = () =>
  ({
    ...disconnectedSnapshot(),
    connection: { status: "connected", device: { host: "z1.local" } },
    job: { phase: "running" },
  }) as unknown as MachineSnapshot

/** What the app keeps on the disk, which outlives it. */
function fakeDisk() {
  const files = {
    settings: null as string | null,
    secret: null as string | null,
    mark: null as string | null,
  }
  const file = (name: "settings" | "mark") => ({
    read: () => {
      const text = files[name]
      if (text === null) throw new Error("No file")
      return text
    },
    write: async (text: string) => void (files[name] = text),
    clear: async () => void (files[name] = null),
  })
  return {
    files,
    file,
    encrypts: true,
    onLoad: () => {},
    onDelivered: () => {},
  }
}

function service(
  machine: () => MachineSnapshot = disconnectedSnapshot,
  disk = fakeDisk(),
  startsAt = 0
) {
  let now = startsAt
  const { files } = disk
  const slept: number[] = []
  const power = new MachinePowerService({
    settings: disk.file("settings"),
    leftOffMark: disk.file("mark"),
    secret: {
      load: async () => {
        disk.onLoad()
        return files.secret
      },
      save: async (text) => {
        if (disk.encrypts) files.secret = text
        return disk.encrypts
      },
      clear: async () => void (files.secret = null),
    },
    provider: homeAssistant,
    machine,
    keepAwake: () => {},
    deliveredMessages: async () => disk.onDelivered(),
    now: () => now,
    sleep: async (ms) => {
      slept.push(ms)
      now += ms
    },
  })
  return { power, slept, disk, settings: () => files.settings }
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
    acceptLeftOff: false,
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
    const { power } = await configured(jobRunning)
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

  test("a job started while the token was read is not cut", async () => {
    const { disk } = await configured()
    let machine = disconnectedSnapshot
    const { power } = service(() => machine(), disk)
    disk.onLoad = () => {
      machine = jobRunning
    }
    await expect(
      power.run({ action: "restart", acceptUnknown: true })
    ).rejects.toMatchObject({ code: "BUSY" })
    await power.idle()
    expect(server.requests).toEqual([])
    expect(disk.files.mark).toBeNull()
  })

  test("a request given up before anything was sent sends nothing", async () => {
    const { power, disk } = await configured()
    const page = new AbortController()
    const run = power.run(
      { action: "restart", acceptUnknown: true },
      page.signal
    )
    page.abort()
    await expect(run).rejects.toMatchObject({ code: "CANCELLED" })
    await power.idle()
    expect(server.requests).toEqual([])
    expect(disk.files.mark).toBeNull()
  })

  test("a restart waits for the network before its only turn on", async () => {
    const { power } = await configured()
    let lost = 0
    server.fail = () => {
      if (server.state === "on" || lost > 20) return null
      // The first reading, which confirms it is off, gets through.
      return lost++ === 0 ? null : "lost"
    }
    await expect(
      power.run({ action: "restart", acceptUnknown: true })
    ).resolves.toMatchObject({ result: "done", state: "on" })
    expect(server.commands()).toEqual(["turn_off", "turn_on"])
  })

  test("an outlet slow to report it is off may be off, until it says so", async () => {
    const { power } = await configured()
    // It takes the command, and goes on reporting on for a while.
    let reads = 0
    server.fail = (request) => {
      if (request.startsWith("POST")) return Response.json([])
      if (++reads === 30) server.state = "off"
      return null
    }
    const seen: unknown[] = []
    power.subscribe(({ step, state, leftOff }) => {
      if (!step) seen.push([state, leftOff])
    })
    await expect(
      power.run({ action: "restart", acceptUnknown: true })
    ).resolves.toMatchObject({ result: "unconfirmed", state: "on" })
    expect(power.snapshot().leftOff).toBe("maybe")
    await vi.waitFor(() =>
      expect(power.snapshot()).toMatchObject({
        state: "off",
        leftOff: "off",
        outcome: { result: "left-off" },
      })
    )
    expect(seen).toContainEqual(["on", "maybe"])
    expect(server.commands()).toEqual(["turn_off"])
  })

  test("an outlet that still reports on after two minutes was not turned off", async () => {
    const { power, slept, disk } = await configured()
    server.fail = (request) =>
      request.startsWith("POST") ? Response.json([]) : null
    await power.run({ action: "restart", acceptUnknown: true })
    await vi.waitFor(() => expect(power.snapshot().leftOff).toBeNull())
    await power.idle()
    expect(disk.files.mark).toBeNull()
    expect(slept.reduce((a, b) => a + b)).toBeGreaterThanOrEqual(SETTLE_MS)
    expect(server.commands()).toEqual(["turn_off"])
  })

  test("left off outlives a failed turn on, and ends once it is read on", async () => {
    const { power, disk } = await configured()
    server.fail = (request) =>
      request.endsWith("turn_on") ? new Response("", { status: 500 }) : null
    await expect(
      power.run({ action: "restart", acceptUnknown: true })
    ).resolves.toMatchObject({ result: "left-off" })
    await expect(
      power.run({ action: "on", acceptUnknown: false })
    ).resolves.toMatchObject({ result: "unconfirmed", state: "off" })
    expect(power.snapshot().leftOff).toBe("off")
    expect(disk.files.mark).not.toBeNull()

    server.fail = () => null
    await power.run({ action: "on", acceptUnknown: false })
    await power.idle()
    expect(power.snapshot().leftOff).toBeNull()
    expect(disk.files.mark).toBeNull()
  })

  test("a restart cut short is known at the next launch, which only reads", async () => {
    const { power, disk } = await configured()
    let atTurnOff: string | null = null
    server.fail = (request) => {
      if (request.endsWith("turn_off")) atTurnOff = disk.files.mark
      return request.endsWith("turn_on") ? "lost" : null
    }
    await power.run({ action: "restart", acceptUnknown: true })
    expect(atTurnOff).not.toBeNull()

    server.requests.length = 0
    server.fail = () => null
    const next = service(undefined, disk).power
    expect(next.snapshot().leftOff).toBe("maybe")
    next.start()
    await vi.waitFor(() => expect(next.snapshot().leftOff).toBe("off"))
    expect(server.commands()).toEqual([])

    // Turned on by hand meanwhile.
    server.state = "on"
    const later = service(undefined, disk, SETTLE_MS).power
    later.start()
    await vi.waitFor(() => expect(later.snapshot().leftOff).toBeNull())
    await later.idle()
    expect(disk.files.mark).toBeNull()
    expect(server.commands()).toEqual([])
  })

  /** A restart whose turn on is lost, so that it leaves the outlet off. */
  async function cutShort() {
    const made = await configured()
    server.fail = (request) => (request.endsWith("turn_on") ? "lost" : null)
    await made.power.run({ action: "restart", acceptUnknown: true })
    server.fail = () => null
    server.requests.length = 0
    return made
  }

  test("a slow outlet read on at once by the next launch is not believed", async () => {
    const { disk } = await configured()
    const marks = {
      recent: JSON.stringify({
        origin: ADDRESS,
        outletId: OUTLET,
        offAt: "1970-01-01T00:00:00Z",
      }),
      future: JSON.stringify({
        origin: ADDRESS,
        outletId: OUTLET,
        offAt: "2100-01-01T00:00:00Z",
      }),
      "without a time": "A restart of the machine is under way.\n",
    }
    for (const mark of Object.values(marks)) {
      disk.files.mark = mark
      server.state = "on"
      const { power, slept } = service(undefined, disk, 1_000)
      let reads = 0
      server.fail = () => {
        if (++reads === 5) server.state = "off"
        return null
      }
      power.start()
      await vi.waitFor(() => expect(power.snapshot().leftOff).toBe("off"))
      expect(slept.length).toBeGreaterThan(0)
      expect(disk.files.mark).toBe(mark)
    }
    expect(server.commands()).toEqual([])
  })

  test("what arrived while the Keychain blocked the app is heard before the power is cut", async () => {
    for (const action of ["off", "restart"] as const) {
      let machine = disconnectedSnapshot
      const { power, disk } = await configured(() => machine())
      disk.onDelivered = () => {
        machine = jobRunning
      }
      await expect(
        power.run({ action, acceptUnknown: true })
      ).rejects.toMatchObject({ code: "BUSY" })

      machine = disconnectedSnapshot
      const page = new AbortController()
      disk.onDelivered = () => page.abort()
      await expect(
        power.run({ action, acceptUnknown: true }, page.signal)
      ).rejects.toMatchObject({ code: "CANCELLED" })
      await power.idle()
      expect(server.requests).toEqual([])
      expect(disk.files.mark).toBeNull()
    }
  })

  test("the warning goes with its outlet, once the user agreed", async () => {
    const other = {
      address: "http://other.local:8123",
      token: TOKEN,
      outletId: OUTLET,
    }
    const { power, disk } = await cutShort()
    server.state = "on"
    await expect(
      power.configure({ ...other, acceptLeftOff: false })
    ).rejects.toMatchObject({ code: "CONFLICT" })
    await expect(power.forget({ acceptLeftOff: false })).rejects.toMatchObject({
      code: "CONFLICT",
    })
    expect(disk.files.mark).not.toBeNull()

    const { mark } = disk.files
    await power.configure({ ...other, acceptLeftOff: true })
    await power.idle()
    expect(power.snapshot().leftOff).toBeNull()
    expect(disk.files.mark).toBeNull()

    // One of the outlet before, left on the disk, is not this one's.
    disk.files.mark = mark
    const next = service(undefined, disk, SETTLE_MS).power
    expect(next.snapshot().leftOff).toBeNull()
    await next.refresh()
    expect(disk.files.mark).toBe(mark)
  })

  test("turning it off as asked ends the warning of the restart", async () => {
    const { power, disk } = await cutShort()
    expect(power.snapshot().leftOff).toBe("off")
    await expect(
      power.run({ action: "off", acceptUnknown: true })
    ).resolves.toMatchObject({ result: "done", state: "off" })
    await power.idle()
    expect(power.snapshot().leftOff).toBeNull()
    expect(disk.files.mark).toBeNull()
  })

  test("a restart that cannot be recorded sends nothing", async () => {
    const { disk } = await configured()
    const mark = disk.file("mark")
    const { power } = service(undefined, {
      ...disk,
      file: (name) =>
        name === "mark"
          ? { ...mark, write: () => Promise.reject(new Error("Disk full")) }
          : disk.file(name),
    })
    await expect(
      power.run({ action: "restart", acceptUnknown: true })
    ).rejects.toMatchObject({ code: "CONFLICT" })
    expect(server.requests).toEqual([])
    expect(power.snapshot().leftOff).toBeNull()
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

  test("that cannot be encrypted replaces the one kept, and is missing after", async () => {
    const { power, disk } = await configured()
    disk.encrypts = false
    await power.configure({
      address: ADDRESS,
      token: "another-token",
      outletId: OUTLET,
      acceptLeftOff: false,
    })
    expect(power.snapshot().configuration?.token).toBe("session")
    expect(disk.files.secret).toBeNull()
    const next = service(undefined, disk).power
    expect(next.snapshot().configuration?.token).toBe("missing")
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
