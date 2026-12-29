import { describe, expect, it } from "vitest"
import type { JobView } from "./job-view"
import { followStop, keepLeft } from "./job-follow"

describe("keepLeft", () => {
  it("freezes the last value while paused on the same job", () => {
    const last = { jobId: "job", seconds: 120 }
    expect(
      keepLeft(last, { jobId: "job", paused: true, seconds: null })
    ).toEqual(last)
    expect(keepLeft(last, { jobId: "job", paused: true, seconds: 30 })).toEqual(
      last
    )
  })

  it("takes a running value and keeps the last known value when it is null", () => {
    const last = { jobId: "job", seconds: 120 }
    expect(
      keepLeft(last, { jobId: "job", paused: false, seconds: 30 })
    ).toEqual({ jobId: "job", seconds: 30 })
    expect(
      keepLeft(last, { jobId: "job", paused: false, seconds: null })
    ).toEqual(last)
  })

  it("accepts a value while paused only when nothing was known", () => {
    expect(keepLeft(null, { jobId: "job", paused: true, seconds: 30 })).toEqual(
      { jobId: "job", seconds: 30 }
    )
    expect(
      keepLeft(null, { jobId: "job", paused: true, seconds: null })
    ).toBeNull()
  })

  it.each([true, false])(
    "never carries a job to another job (paused: %s)",
    (paused) => {
      expect(
        keepLeft(
          { jobId: "a", seconds: 120 },
          { jobId: "b", paused, seconds: null }
        )
      ).toBeNull()
    }
  )
})

describe("followStop", () => {
  const job = { id: "job", error: null, faults: [], endedAt: 1000 }
  const ended = (over: Record<string, unknown> = {}) =>
    ({
      kind: "ended",
      outcome: "stopped",
      session: null,
      job,
      ...over,
    }) as unknown as JobView

  it("keeps the first alarm while it stays the same", () => {
    const first = followStop(null, ended(), 1, 1000)
    expect(first).toEqual({ jobId: "job", alarm: 1, over: false })
    expect(followStop(first, ended(), 1, 60000)).toEqual(first)
  })

  it("accepts a nearby alarm but closes a late one", () => {
    const pending = followStop(null, ended(), null, 1000)
    expect(followStop(pending, ended(), 1, 2000)).toEqual({
      jobId: "job",
      alarm: 1,
      over: false,
    })
    expect(followStop(pending, ended(), 1, 9000)).toEqual({
      jobId: "job",
      alarm: null,
      over: true,
    })
  })

  it("stays over after the alarm is cleared", () => {
    const first = followStop(null, ended(), 1, 1000)
    const cleared = followStop(first, ended(), null, 1000)
    expect(cleared).toEqual({ jobId: "job", alarm: null, over: true })
    expect(followStop(cleared, ended(), 1, 1500)).toEqual(cleared)
  })

  it("closes when another alarm code arrives", () => {
    const first = followStop(null, ended(), 1, 1000)
    expect(followStop(first, ended(), 13, 1500)).toEqual({
      jobId: "job",
      alarm: null,
      over: true,
    })
  })

  it("returns null for faults, errors and failed outcomes", () => {
    expect(
      followStop(
        null,
        ended({
          job: { ...job, faults: [{ at: 0, line: null, message: "x" }] },
        }),
        1,
        1000
      )
    ).toBeNull()
    expect(
      followStop(null, ended({ job: { ...job, error: "x" } }), 1, 1000)
    ).toBeNull()
    expect(followStop(null, ended({ outcome: "failed" }), 1, 1000)).toBeNull()
  })
})
