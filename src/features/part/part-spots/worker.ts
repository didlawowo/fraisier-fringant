import { createEndpoint } from "@openspindle/rpc"
import { messagePortTransport } from "@openspindle/rpc/message-port"
import { partSpots } from "@/domain/cutting/part/placement"
import { kitForPlate } from "@/domain/fixtures/catalog"
import { partSpotsContract } from "./contract"

// The client's first message hands over the port it calls on.
self.addEventListener(
  "message",
  (event: MessageEvent) => {
    const port = event.ports.at(0)
    if (!port) return
    createEndpoint({
      transport: messagePortTransport(port),
      serve: {
        contract: partSpotsContract,
        handlers: {
          methods: {
            find: ({ source, plate, tools }) =>
              partSpots(source, plate, kitForPlate(plate), tools),
          },
          events: {},
        },
      },
    })
  },
  { once: true }
)
