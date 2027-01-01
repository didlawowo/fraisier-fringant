import { useEffect, useState } from "react"
import { useWorkspace } from "@/app/workspace/workspace-context"
import { log } from "@/app/errors/log"
import { placeSearch } from "@/domain/cutting/suggested-place"
import type { PlaceFound } from "@/domain/cutting/suggested-place"
import { kitForPlate } from "@/domain/fixtures/catalog"
import type { Operation } from "@/domain/operations/operation"
import type { Plate } from "@/domain/plate/plate"

/** How long the shape stays as it is before its search starts, in milliseconds. */
const SETTLED = 300

/**
 * Where a misplaced contour could go (`placeSearch`); null while it is looked for. The search
 * lets the window answer between two checks, and a change of the plates starts it over.
 */
export function useSuggestedPlace(
  plate: Plate,
  operation: Operation | null
): PlaceFound | null {
  const tools = useWorkspace((state) => state.tools)
  const plates = useWorkspace((state) => state.plates)
  const [last, setLast] = useState<{
    operation: Operation
    plates: readonly Plate[]
    tools: unknown
    found: PlaceFound
  } | null>(null)
  useEffect(() => {
    if (!operation) return
    const search = placeSearch(
      plate,
      operation,
      tools,
      kitForPlate(plate),
      plates
    )
    const end = (found: PlaceFound) =>
      setLast({ operation, plates, tools, found })
    const advance = () => {
      try {
        const step = search.next()
        if (step.done) end(step.value)
        else timer = setTimeout(advance)
      } catch (error) {
        log.error("Looking for a contour's place failed", error)
        end({ place: null, complete: false })
      }
    }
    let timer = setTimeout(advance, SETTLED)
    return () => clearTimeout(timer)
  }, [plate, operation, tools, plates])
  if (!last || last.operation !== operation) return null
  return last.plates === plates && last.tools === tools ? last.found : null
}
