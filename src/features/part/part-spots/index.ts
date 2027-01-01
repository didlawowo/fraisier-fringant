import { createEndpoint } from "@openspindle/rpc"
import type { EmptyContract } from "@openspindle/rpc"
import { messagePortTransport } from "@openspindle/rpc/message-port"
import type { PartSpot } from "@/domain/cutting/part/placement"
import { partSpotsContract } from "./contract"
import type { PartSpotsContract, PartSpotsRequest } from "./contract"

/**
 * Finds where a part fits in the stock, off the main thread: a large sheet takes seconds. Each
 * search has its own worker, which ends with it, as a search cannot be interrupted otherwise.
 */
export async function findPartSpots(
  { source, plate, tools }: PartSpotsRequest,
  signal?: AbortSignal
): Promise<PartSpot[]> {
  signal?.throwIfAborted()
  const worker = new Worker(new URL("./worker.ts", import.meta.url), {
    type: "module",
    name: "Part places",
  })
  const channel = new MessageChannel()
  const peer = createEndpoint<EmptyContract, PartSpotsContract>({
    transport: messagePortTransport(channel.port1),
    remote: partSpotsContract,
    onClose: () => worker.terminate(),
  })
  const stop = () => peer.close("The search for places was stopped.")
  // A worker that fails to load never answers: fail its call instead of waiting.
  worker.addEventListener("error", stop)
  signal?.addEventListener("abort", stop, { once: true })
  worker.postMessage(null, [channel.port2])
  const held = new Set(plate.tools.map(({ toolId }) => toolId))
  try {
    return await peer.call("find", {
      source,
      plate,
      tools: tools.filter(({ id }) => held.has(id)),
    })
  } finally {
    signal?.removeEventListener("abort", stop)
    stop()
  }
}
