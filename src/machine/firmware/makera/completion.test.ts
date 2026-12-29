import { expect, it } from "vitest"
import type { PreparedProgram, Telemetry } from "../../contract/index.ts"
import { MakeraCompletion } from "./completion.ts"
import { classifyLine, isStopReply } from "./lines.ts"

const program = { lineCount: 10, pauseLines: [] } as unknown as PreparedProgram
const alarm = {
  state: "Alarm",
  alarm: 1,
  job: null,
} as unknown as Telemetry

const newCompletion = () => new MakeraCompletion(program, null, () => 0)
const send = (completion: MakeraCompletion, text: string) =>
  completion.line(classifyLine(text), null)

it("ignores stop replies after a requested stop", () => {
  const completion = newCompletion()
  completion.stopRequested()
  send(completion, "ALARM: Abort during cycle")
  send(completion, "error:Alarm lock")
  completion.status(alarm)

  expect(isStopReply("ALARM: Abort during cycle")).toBe(true)
  expect(isStopReply("error:Alarm lock")).toBe(true)
  expect(completion.update.phase).toBe("stopped")
  expect(completion.update.faults).toEqual([])
})

it("ignores a halted reply after a requested stop", () => {
  const completion = newCompletion()
  completion.stopRequested()
  send(completion, "ALARM: Halted - reset or $X to clear")
  send(completion, "error:Alarm lock")
  completion.status(alarm)

  expect(isStopReply("ALARM: Halted - reset or $X to clear")).toBe(true)
  expect(completion.update.phase).toBe("stopped")
  expect(completion.update.faults).toEqual([])
})

it("keeps an unexpected probe fault after a requested stop", () => {
  const completion = newCompletion()
  completion.stopRequested()
  send(completion, "ALARM: unexpected probe trigger")
  completion.status(alarm)

  expect(isStopReply("ALARM: unexpected probe trigger")).toBe(false)
  expect(completion.update.phase).toBe("stopped")
  expect(completion.update.faults).toHaveLength(1)
  expect(completion.update.faults[0]?.message).toBe(
    "ALARM: unexpected probe trigger"
  )
})

it("fails an abort that was not requested", () => {
  const completion = newCompletion()
  send(completion, "ALARM: Abort during cycle")
  completion.status(alarm)

  expect(completion.update.phase).toBe("failed")
  expect(completion.update.faults).toHaveLength(1)
})

it("keeps only the unexpected probe fault", () => {
  const completion = newCompletion()
  send(completion, "ALARM: unexpected probe trigger")
  completion.stopRequested()
  send(completion, "ALARM: Abort during cycle")
  completion.status(alarm)

  expect(completion.update.faults).toHaveLength(1)
  expect(completion.update.faults[0]?.message).toBe(
    "ALARM: unexpected probe trigger"
  )
})
