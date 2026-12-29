import { isJsonObject } from "../upgrade/json"
import type { ProjectDocument } from "./document"

/**
 * In the payload, an operation of a saved version whose source the file already holds says which
 * one (`{ kind: "shared", index }`) instead of repeating it: its place among the sources written
 * in full, the plates' operations first, then each version's, in order.
 */
const SHARED_KIND = "shared"

/** The plates with every operation's source replaced by what `change` makes of it. */
function withSources(
  plates: unknown,
  change: (source: unknown) => unknown
): unknown {
  if (!Array.isArray(plates)) return plates
  return plates.map((plate: unknown) => {
    if (!isJsonObject(plate) || !Array.isArray(plate.operations)) return plate
    return {
      ...plate,
      operations: plate.operations.map((operation: unknown) =>
        isJsonObject(operation) && Object.hasOwn(operation, "source")
          ? { ...operation, source: change(operation.source) }
          : operation
      ),
    }
  })
}

/** The versions with their plates' operation sources changed. */
function versionsWithSources(
  versions: readonly unknown[],
  change: (source: unknown) => unknown
): unknown[] {
  return versions.map((version) =>
    isJsonObject(version)
      ? { ...version, plates: withSources(version.plates, change) }
      : version
  )
}

/** The document as the payload stores it: a source several versions hold is written once. */
export function withSharedSources(document: ProjectDocument): unknown {
  if (!document.versions?.length) return document
  const places = new Map<string, number>()
  let written = 0
  withSources(document.plates, (source) => {
    const text = JSON.stringify(source)
    if (!places.has(text)) places.set(text, written)
    written += 1
    return source
  })
  const versions = versionsWithSources(document.versions, (source) => {
    const text = JSON.stringify(source)
    const index = places.get(text)
    if (index !== undefined) return { kind: SHARED_KIND, index }
    places.set(text, written)
    written += 1
    return source
  })
  return { ...document, versions }
}

/** A payload with the sources its versions share in full again. Throws when one is missing. */
export function withFullSources(
  payload: Record<string, unknown>
): Record<string, unknown> {
  if (!Array.isArray(payload.versions)) return payload
  const written: unknown[] = []
  withSources(payload.plates, (source) => {
    written.push(source)
    return source
  })
  const versions = versionsWithSources(payload.versions, (source) => {
    if (!isJsonObject(source) || source.kind !== SHARED_KIND) {
      written.push(source)
      return source
    }
    const { index } = source
    if (typeof index !== "number" || !Object.hasOwn(written, index))
      throw new Error(
        "The project data is invalid: a saved version uses an operation source the file does not hold."
      )
    return written[index]
  })
  return { ...payload, versions }
}
