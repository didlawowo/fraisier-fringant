import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  REPORT_MAX_BYTES,
  alertKey,
  readAnswer,
  reportText,
  withNewAlerts,
} from "../../electron/main/supervision/report"
import { postReport } from "../../electron/main/supervision/report-client"
import { SupervisionService } from "../../electron/main/supervision/supervision-service"
import type { SupervisionOptions } from "../../electron/main/supervision/supervision-service"
import { disconnectedSnapshot } from "@/machine/contract"
import type { JobState, MachineSnapshot } from "@/machine/contract"
import { reportAddress } from "@/platform/contract/supervision"

vi.mock("../../electron/main/diagnostics/log", () => ({
  log: { debug: vi.fn(), info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}))

const ADDRESS = "http://server.test/plugin/report"
const TOKEN = "a-token-of-the-server"

const job = (over: Partial<JobState> = {}) =>
  ({
    id: "job-1",
    name: "bracket.nc",
    phase: "running",
    program: { lineCount: 10 },
    progress: null,
    wait: null,
    startedAt: 1_000,
    endedAt: null,
    ...over,
  }) as JobState

const withJob = (state: JobState | null): MachineSnapshot => ({
  ...disconnectedSnapshot(),
  job: state,
})

const alert = (over = {}) => ({
  id: "a1",
  jobId: "job-1",
  kind: "part-moved",
  at: "2027-01-01T16:00:00.000Z",
  message: null,
  ...over,
})

const answer = (alerts: unknown[] = [], over = {}) =>
  JSON.stringify({ version: 1, alerts, monitoring: "watching", ...over })

function memoryFile() {
  let text: string | null = null
  return {
    read: () => {
      if (text === null) throw new Error("none")
      return text
    },
    write: async (value: string) => {
      text = value
    },
    clear: async () => {
      text = null
    },
  }
}

function setup(send: SupervisionOptions["send"]) {
  let secret: string | null = null
  let machine = withJob(null)
  const stopCamera = vi.fn()
  const watchCamera = vi.fn<SupervisionOptions["watchCamera"]>(() => stopCamera)
  const onAlert = vi.fn()
  const service = new SupervisionService({
    settings: memoryFile(),
    secret: {
      load: async () => secret,
      save: async (value) => {
        secret = value
        return true
      },
      clear: async () => {
        secret = null
      },
    },
    send,
    watchCamera,
    machine: () => machine,
    appVersion: "1.0.0",
    onAlert,
  })
  const show = (state: JobState | null) => {
    machine = withJob(state)
    service.machineChanged(machine)
  }
  return { service, show, watchCamera, stopCamera, onAlert }
}

describe("a report", () => {
  const input = {
    now: 2_000,
    appVersion: "1.0.0",
    snapshot: withJob(job()),
    job: job(),
    camera: "live" as const,
  }

  it("leaves out an image that would make it too large, and only that", () => {
    const small = { jpeg: new Uint8Array(9_000), receivedAt: 1_900 }
    const large = { jpeg: new Uint8Array(80_000), receivedAt: 1_900 }
    expect(
      JSON.parse(reportText({ ...input, frame: small }).text).frame
    ).toEqual({
      receivedAt: "1970-01-01T00:00:01.900Z",
      jpeg: Buffer.from(small.jpeg).toString("base64"),
    })
    const { text, hasImage } = reportText({ ...input, frame: large })
    expect(hasImage).toBe(false)
    expect(Buffer.byteLength(text)).toBeLessThanOrEqual(REPORT_MAX_BYTES)
    expect(JSON.parse(text)).toMatchObject({
      frame: null,
      camera: "live",
      job: { id: "job-1", phase: "running", lineCount: 10 },
    })
  })
})

describe("an answer", () => {
  it("keeps the alerts of the job that read, and ignores what it does not know", () => {
    const text = answer(
      [
        alert({ score: 1 }),
        alert({ id: "a2", jobId: "other" }),
        alert({ id: "a3", at: "yesterday" }),
        "nonsense",
      ],
      { monitoring: "something-new", more: true }
    )
    expect(readAnswer(text, job())).toEqual({
      monitoring: null,
      alerts: [{ ...alert(), jobName: "bracket.nc" }],
    })
  })

  it("is none when it is not JSON, or not of this version", () => {
    expect(readAnswer("<html>", job())).toBeNull()
    expect(readAnswer(answer([], { version: 2 }), job())).toBeNull()
  })

  it("shows an alert once, and not again once acknowledged", () => {
    const a = { ...alert(), jobName: "x" }
    expect(withNewAlerts([], [a, a], new Set())).toEqual([a])
    expect(withNewAlerts([a], [a], new Set())).toEqual([a])
    expect(withNewAlerts([], [a], new Set([alertKey(a)]))).toEqual([])
    // A server may number the alerts of each job from one.
    const other = { ...a, jobId: "job-2" }
    expect(withNewAlerts([a], [other], new Set([alertKey(a)]))).toEqual([
      a,
      other,
    ])
  })
})

it("takes a full http address, without credentials", () => {
  expect(reportAddress(` ${ADDRESS}?a=1#top `)).toBe(`${ADDRESS}?a=1`)
  for (const address of [
    "server.test/report",
    "file:///etc/passwd",
    "http://user:secret@server.test/report",
  ])
    expect(reportAddress(address)).toBeNull()
})

describe("posting", () => {
  afterEach(() => vi.unstubAllGlobals())

  it("follows no redirection, and tells a refused token from a failure", async () => {
    const fetched = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(new Response(null, { status: 302 }))
      .mockResolvedValueOnce(new Response(null, { status: 403 }))
      .mockRejectedValueOnce(new TypeError("fetch failed"))
    vi.stubGlobal("fetch", fetched)
    const post = () =>
      postReport(
        { address: ADDRESS, token: TOKEN },
        "{}",
        new AbortController().signal
      )
    expect((await post()).kind).toBe("failed")
    expect(fetched.mock.calls[0]?.[1]?.redirect).toBe("manual")
    expect((await post()).kind).toBe("refused")
    expect((await post()).kind).toBe("failed")
  })
})

describe("the service", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it("sends nothing without a job, then one report a second until the end", async () => {
    const bodies: string[] = []
    const send = vi.fn<SupervisionOptions["send"]>(async (_target, body) => {
      bodies.push(body)
      return { kind: "answered", text: answer([alert()]) }
    })
    const { service, show, watchCamera, stopCamera, onAlert } = setup(send)
    await service.configure({ address: ADDRESS, token: TOKEN })
    await vi.advanceTimersByTimeAsync(5_000)
    expect(send).not.toHaveBeenCalled()
    expect(watchCamera).not.toHaveBeenCalled()

    show(job())
    await vi.advanceTimersByTimeAsync(2_500)
    expect(send).toHaveBeenCalledTimes(3)
    expect(send.mock.calls[0]?.[0]).toEqual({ address: ADDRESS, token: TOKEN })
    expect(service.snapshot()).toMatchObject({
      link: "watched",
      monitoring: "watching",
      alerts: [{ id: "a1", jobName: "bracket.nc" }],
    })
    expect(onAlert).toHaveBeenCalledTimes(1)

    show(job({ phase: "completed", endedAt: 9_000 }))
    await vi.advanceTimersByTimeAsync(5_000)
    expect(send).toHaveBeenCalledTimes(4)
    expect(JSON.parse(bodies[3] ?? "").job.phase).toBe("completed")
    expect(stopCamera).toHaveBeenCalledTimes(1)
    // The alert outlives the job, until the user has seen it.
    expect(service.snapshot()).toMatchObject({ link: "idle" })
    expect(service.snapshot().alerts).toHaveLength(1)
    expect(service.acknowledge(alert()).alerts).toEqual([])
  })

  it("says that nobody watches once the server is silent, and that it is back", async () => {
    let silent = false
    const { service, show } = setup(async () =>
      silent
        ? { kind: "failed", cause: "TimeoutError" }
        : { kind: "answered", text: answer() }
    )
    await service.configure({ address: ADDRESS, token: TOKEN })
    show(job())
    await vi.advanceTimersByTimeAsync(1_500)
    silent = true
    await vi.advanceTimersByTimeAsync(3_000)
    expect(service.snapshot().link).toBe("watched")
    await vi.advanceTimersByTimeAsync(5_000)
    expect(service.snapshot().link).toBe("lost")
    silent = false
    await vi.advanceTimersByTimeAsync(1_500)
    expect(service.snapshot().link).toBe("watched")
  })

  it("reports a job that vanished as lost, five times at most", async () => {
    const phases: string[] = []
    const { service, show } = setup(async (_target, body) => {
      phases.push(JSON.parse(body).job.phase)
      return { kind: "failed", cause: "ECONNREFUSED" }
    })
    await service.configure({ address: ADDRESS, token: TOKEN })
    show(job())
    await vi.advanceTimersByTimeAsync(100)
    show(null)
    // The machine goes on telling its state: the end is not sent any faster.
    for (let count = 0; count < 10; count++) {
      await vi.advanceTimersByTimeAsync(100)
      show(null)
    }
    expect(phases).toEqual(["running", "lost"])
    await vi.advanceTimersByTimeAsync(60_000)
    expect(phases).toEqual(["running", ...Array(5).fill("lost")])
    // Its program may go on: the user is told until the machine is seen at rest.
    expect(service.snapshot().link).toBe("disconnected")
    const seen = (state: string) =>
      service.machineChanged({
        ...withJob(null),
        connection: { ...withJob(null).connection, status: "connected" },
        telemetry: { state },
      } as MachineSnapshot)
    seen("Run")
    expect(service.snapshot().link).toBe("disconnected")
    seen("Idle")
    expect(service.snapshot().link).toBe("idle")
  })

  it("says that the supervision sees nothing when no image can be sent", async () => {
    const { service, show, watchCamera } = setup(async () => ({
      kind: "answered",
      text: answer(),
    }))
    await service.configure({ address: ADDRESS, token: TOKEN })
    show(job())
    await vi.advanceTimersByTimeAsync(8_000)
    expect(service.snapshot().monitoring).toBe("watching")
    const image = (size: number) =>
      watchCamera.mock.calls[0]?.[0]({
        kind: "frame",
        jpeg: new Uint8Array(size),
        receivedAt: 1,
      })
    image(80_000)
    await vi.advanceTimersByTimeAsync(4_000)
    expect(service.snapshot()).toMatchObject({
      link: "watched",
      monitoring: "blind",
    })
    image(9_000)
    await vi.advanceTimersByTimeAsync(1_500)
    expect(service.snapshot().monitoring).toBe("watching")
  })

  it("never has two requests under way, and follows one job with the next", async () => {
    const jobs: string[] = []
    let under = 0
    let most = 0
    const { service, show, watchCamera, stopCamera } = setup(
      async (_target, body) => {
        most = Math.max(most, ++under)
        await new Promise((resolve) => setTimeout(resolve, 1_500))
        under--
        const { id, phase } = JSON.parse(body).job
        jobs.push(`${id} ${phase}`)
        return { kind: "answered", text: answer() }
      }
    )
    await service.configure({ address: ADDRESS, token: TOKEN })
    show(job())
    await vi.advanceTimersByTimeAsync(500)
    show(job({ phase: "completed", endedAt: 2_000 }))
    show(job({ id: "job-2" }))
    await vi.advanceTimersByTimeAsync(3_000)
    expect(most).toBe(1)
    expect(jobs).toEqual(["job-1 running", "job-1 completed"])
    await vi.advanceTimersByTimeAsync(1_500)
    expect(jobs[2]).toBe("job-2 running")
    expect(watchCamera).toHaveBeenCalledTimes(2)
    expect(stopCamera).toHaveBeenCalledTimes(1)
  })

  it("asks a server that refuses the token less often, and stops once removed", async () => {
    const send = vi.fn<SupervisionOptions["send"]>(async () => ({
      kind: "refused",
    }))
    const { service, show } = setup(send)
    await service.configure({ address: ADDRESS, token: TOKEN })
    show(job())
    await vi.advanceTimersByTimeAsync(10_500)
    expect(send).toHaveBeenCalledTimes(2)
    expect(service.snapshot().link).toBe("refused")
    await service.forget()
    await vi.advanceTimersByTimeAsync(20_000)
    expect(send).toHaveBeenCalledTimes(2)
    expect(service.snapshot()).toMatchObject({
      configuration: null,
      link: "idle",
    })
  })

  it("gives the token kept to no other server", async () => {
    const send = vi.fn<SupervisionOptions["send"]>()
    const { service, show } = setup(send)
    await service.configure({ address: ADDRESS, token: TOKEN })
    await expect(
      service.configure({ address: "http://other.test/report", token: null })
    ).rejects.toThrow("access token")
    expect(service.snapshot().configuration?.address).toBe(ADDRESS)
    await service.forget()
    show(job())
    await vi.advanceTimersByTimeAsync(3_000)
    expect(send).not.toHaveBeenCalled()
  })
})
