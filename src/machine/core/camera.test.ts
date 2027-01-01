import { expect, it, vi } from "vitest"
import { CameraFeed } from "./camera.ts"
import type { CameraConnector } from "./ports.ts"

const JPEG = new Uint8Array([0xff, 0xd8, 0xff, 0xd9])
const URL = "ws://camera.test"

it("opens a failed camera again for a new subscriber, and for those still there", () => {
  const opened: Parameters<CameraConnector["open"]>[1][] = []
  const feed = new CameraFeed(
    {
      open: (_url, events) => {
        opened.push(events)
        return { send: vi.fn(), close: vi.fn() }
      },
    },
    { now: () => 0, setTimeout: vi.fn(), clearTimeout: vi.fn() }
  )
  const first: string[] = []
  const second: string[] = []
  const note = (seen: string[]) => (event: { kind: string; status?: string }) =>
    seen.push(event.status ?? event.kind)
  feed.subscribe(URL, note(first))
  const stop = feed.subscribe(URL, note(second))
  opened[0]?.closed()
  expect(second).toEqual(["connecting", "error"])

  stop()
  feed.subscribe(URL, note(second))
  expect(opened).toHaveLength(2)
  // What the connection it replaced still says changes nothing.
  opened[0]?.closed()
  opened[0]?.binary(JPEG)
  opened[1]?.binary(JPEG)
  expect(first).toEqual(["connecting", "error", "connecting", "live", "frame"])
  expect(second.slice(2)).toEqual(["connecting", "live", "frame"])
})
