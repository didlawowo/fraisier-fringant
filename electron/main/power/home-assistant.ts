import { RpcError } from "@openspindle/rpc"
import { z } from "zod"
import { toDisplayName } from "../../../src/machine/contract/index.ts"
import type {
  Outlet,
  OutletState,
} from "../../../src/platform/contract/machine-power"
import { log } from "../diagnostics/log"
import type { OutletProvider, OutletServer } from "./outlets"

const READ_TIMEOUT_MS = 5_000
/** Home Assistant answers a service call once it is done, which slow devices take seconds for. */
const LIST_TIMEOUT_MS = 15_000
const COMMAND_TIMEOUT_MS = 15_000
/** Every entity of a large home, with its attributes. */
const LIST_MAX_BYTES = 32 * 1024 * 1024
const STATE_MAX_BYTES = 1024 * 1024

const SwitchIdSchema = z
  .string()
  .max(255)
  .regex(/^switch\.[a-z0-9_]+$/)

const EntitySchema = z.object({
  entity_id: SwitchIdSchema,
  state: z.string(),
  attributes: z.object({
    friendly_name: z.string().optional().catch(undefined),
  }),
})

const invalidResponse = () =>
  new RpcError(
    "FAILED",
    "The server's answer is not one of Home Assistant's. Check its address."
  )

function stateOf(state: string): OutletState {
  if (state === "on" || state === "off") return state
  return "unavailable"
}

function outletOf(entity: z.infer<typeof EntitySchema>): Outlet {
  return {
    id: entity.entity_id,
    name: toDisplayName(
      entity.attributes.friendly_name ?? "",
      entity.entity_id.slice(0, 128)
    ),
    state: stateOf(entity.state),
  }
}

function statusError(status: number): RpcError {
  // Never followed: the request carries the token, which another host must not get.
  if (status === 0 || (status >= 300 && status < 400))
    return new RpcError(
      "FAILED",
      "The server redirects to another address, which OpenSpindle does not follow to protect the access token. Enter the address it redirects to."
    )
  if (status === 401 || status === 403)
    return new RpcError(
      "PERMISSION_DENIED",
      "Home Assistant refused the access token. Enter another one in Settings › Power."
    )
  if (status === 404)
    return new RpcError(
      "NOT_FOUND",
      "Home Assistant does not know this outlet. Choose it again in Settings › Power."
    )
  return new RpcError(
    "UNAVAILABLE",
    "Home Assistant could not answer the request. Check that it is running."
  )
}

/** An error's system code, such as ECONNREFUSED: its message names the server's address. */
function failureCode(error: unknown): string {
  if (!(error instanceof Error)) return "unknown"
  const cause: unknown = error.cause
  if (cause && typeof cause === "object" && "code" in cause)
    return String(cause.code)
  return error.name
}

function requestError(error: unknown): RpcError {
  if (error instanceof RpcError) return error
  if (error instanceof Error && error.name === "TimeoutError")
    return new RpcError("TIMEOUT", "Home Assistant did not answer in time.")
  return new RpcError(
    "UNAVAILABLE",
    "Home Assistant could not be reached. Check its address and the network."
  )
}

async function readText(response: Response, maxBytes: number): Promise<string> {
  if (!response.body) return ""
  const chunks: Uint8Array[] = []
  let size = 0
  for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength
    if (size > maxBytes) throw invalidResponse()
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString("utf8")
}

function parsed(text: string): unknown {
  try {
    return JSON.parse(text)
  } catch {
    throw invalidResponse()
  }
}

let lastFailure: string | null = null

/** Once for a run of the same failure: an outlet is read twice a second while it changes. */
function logFailure(failure: string) {
  if (failure !== lastFailure) log.warn(`Home Assistant: ${failure}`)
  lastFailure = failure
}

type RequestOptions = {
  /** What the log calls it: neither the address nor the token goes there. */
  readonly label: string
  readonly timeoutMs: number
  readonly maxBytes: number
  readonly command?: { readonly entity_id: string }
}

async function request(
  { origin, token }: OutletServer,
  path: string,
  { label, timeoutMs, maxBytes, command }: RequestOptions
): Promise<unknown> {
  log.debug(`Home Assistant: ${label}`)
  try {
    const response = await fetch(`${origin}${path}`, {
      method: command ? "POST" : "GET",
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
        ...(command ? { "Content-Type": "application/json" } : {}),
      },
      ...(command ? { body: JSON.stringify(command) } : {}),
      redirect: "manual",
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (!response.ok) {
      await response.body?.cancel()
      logFailure(`${label} failed with status ${response.status}`)
      throw statusError(response.status)
    }
    const answer = parsed(await readText(response, maxBytes))
    lastFailure = null
    return answer
  } catch (error) {
    if (!(error instanceof RpcError))
      logFailure(`${label} failed (${failureCode(error)})`)
    throw requestError(error)
  }
}

/** Home Assistant's REST API (developers.home-assistant.io/docs/api/rest), its switches only. */
export const homeAssistant: OutletProvider = {
  async list(server) {
    const answer = await request(server, "/api/states", {
      label: "listing the outlets",
      timeoutMs: LIST_TIMEOUT_MS,
      maxBytes: LIST_MAX_BYTES,
    })
    if (!Array.isArray(answer)) throw invalidResponse()
    return answer
      .flatMap((item: unknown) => {
        const entity = EntitySchema.safeParse(item)
        return entity.success ? [outletOf(entity.data)] : []
      })
      .sort((a, b) => a.name.localeCompare(b.name))
  },
  outlet(server, id) {
    const known = SwitchIdSchema.safeParse(id)
    if (!known.success) throw statusError(404)
    const entityId = known.data
    return {
      async read() {
        const answer = EntitySchema.safeParse(
          await request(server, `/api/states/${entityId}`, {
            label: "reading the outlet",
            timeoutMs: READ_TIMEOUT_MS,
            maxBytes: STATE_MAX_BYTES,
          })
        )
        if (!answer.success || answer.data.entity_id !== entityId)
          throw invalidResponse()
        return outletOf(answer.data)
      },
      async turn(state) {
        await request(server, `/api/services/switch/turn_${state}`, {
          label: `turning the outlet ${state}`,
          timeoutMs: COMMAND_TIMEOUT_MS,
          maxBytes: STATE_MAX_BYTES,
          command: { entity_id: entityId },
        })
      },
    }
  },
}
