import { createEndpoint } from "@openspindle/rpc"
import { messagePortTransport } from "@openspindle/rpc/message-port"
import { checkMaterial } from "@/domain/cutting/material-check"
import { parseGCode } from "@/domain/nc/gcode"
import { materialCheckContract } from "./contract"

// The client's first message hands over the port it calls on.
self.addEventListener(
  "message",
  (event: MessageEvent) => {
    const port = event.ports.at(0)
    if (!port) return
    createEndpoint({
      transport: messagePortTransport(port),
      serve: {
        contract: materialCheckContract,
        handlers: {
          methods: {
            check: ({ source, request }) => {
              const { segments, settles } = parseGCode(source)
              return checkMaterial({ ...request, segments, settles })
            },
          },
          events: {},
        },
      },
    })
  },
  { once: true }
)
