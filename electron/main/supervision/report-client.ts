export const REPORT_TIMEOUT_MS = 3_000
const ANSWER_MAX_BYTES = 256 * 1024

export type ReportTarget = { readonly address: string; readonly token: string }

/** `failed` names its cause for the log, without the server's address. */
export type ReportResult =
  | { readonly kind: "answered"; readonly text: string }
  | { readonly kind: "refused" }
  | { readonly kind: "failed"; readonly cause: string }

export type ReportSender = (
  target: ReportTarget,
  body: string,
  signal: AbortSignal
) => Promise<ReportResult>

/** An error's system code, such as ECONNREFUSED: its message names the server's address. */
function failureCode(error: unknown): string {
  if (!(error instanceof Error)) return "unknown"
  const cause: unknown = error.cause
  if (cause && typeof cause === "object" && "code" in cause)
    return String(cause.code)
  return error.name
}

async function readText(response: Response): Promise<string | null> {
  if (!response.body) return ""
  const chunks: Uint8Array[] = []
  let size = 0
  for await (const chunk of response.body as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength
    if (size > ANSWER_MAX_BYTES) return null
    chunks.push(chunk)
  }
  return Buffer.concat(chunks).toString("utf8")
}

/** Posts one report, once. A redirection is not followed: the token goes to no other server. */
export const postReport: ReportSender = async (target, body, signal) => {
  try {
    const response = await fetch(target.address, {
      method: "POST",
      redirect: "manual",
      headers: {
        authorization: `Bearer ${target.token}`,
        "content-type": "application/json",
        accept: "application/json",
      },
      body,
      signal: AbortSignal.any([signal, AbortSignal.timeout(REPORT_TIMEOUT_MS)]),
    })
    if (!response.ok) {
      await response.body?.cancel()
      if (response.status === 401 || response.status === 403)
        return { kind: "refused" }
      return { kind: "failed", cause: `status ${response.status}` }
    }
    const text = await readText(response)
    if (text === null) return { kind: "failed", cause: "answer too long" }
    return { kind: "answered", text }
  } catch (error) {
    return { kind: "failed", cause: failureCode(error) }
  }
}
