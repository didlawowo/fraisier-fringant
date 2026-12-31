import { createEndpoint } from "@openspindle/rpc"
import type { EmptyContract } from "@openspindle/rpc"
import { messagePortTransport } from "@openspindle/rpc/message-port"
import type { MaterialProblem } from "@/domain/cutting/material-check"
import type { MaterialCheckRequest } from "@/domain/design-rules/material-rules"
import { materialCheckContract } from "./contract"
import type { MaterialCheckContract } from "./contract"

/**
 * Checks what a program leaves of its stock, off the main thread. Each check has its own worker,
 * which ends with it: the plate it holds is large, and a check cannot be interrupted otherwise.
 */
export async function checkProgramMaterial(
  source: string,
  request: MaterialCheckRequest,
  signal: AbortSignal
): Promise<MaterialProblem[]> {
  signal.throwIfAborted()
  const worker = new Worker(new URL("./worker.ts", import.meta.url), {
    type: "module",
    name: "Material check",
  })
  const channel = new MessageChannel()
  const peer = createEndpoint<EmptyContract, MaterialCheckContract>({
    transport: messagePortTransport(channel.port1),
    remote: materialCheckContract,
    onClose: () => worker.terminate(),
  })
  const stop = () => peer.close("The material check was stopped.")
  // A worker that fails to load never answers: fail its call instead of waiting.
  worker.addEventListener("error", stop)
  signal.addEventListener("abort", stop, { once: true })
  worker.postMessage(null, [channel.port2])
  try {
    return await peer.call("check", { source, request })
  } finally {
    signal.removeEventListener("abort", stop)
    stop()
  }
}
