import { MessageChannelMain } from "electron"

const PAUSE_MS = 50

/** A message through a port of our own, which comes behind those already waiting. */
const roundTrip = () =>
  new Promise<void>((resolve) => {
    const { port1, port2 } = new MessageChannelMain()
    port1.once("message", () => {
      port1.close()
      resolve()
    })
    port1.start()
    port2.postMessage(null)
  })

/**
 * Settles once the port messages that arrived while the main process was blocked, such as by the
 * Keychain's question, were handled. Chromium delivers them, not Node: measured in Electron, all
 * of them still wait after setImmediate or a single round trip, and at times after a timer of
 * 0 ms. None did after two round trips, nor after 50 ms, so this does both.
 */
export async function deliveredMessages(): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, PAUSE_MS))
  await roundTrip()
  await roundTrip()
}
