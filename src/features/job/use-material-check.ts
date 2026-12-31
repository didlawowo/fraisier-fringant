import { useMemo } from "react"
import { useQuery } from "@tanstack/react-query"
import { useWorkspace } from "@/app/workspace/workspace-context"
import type { CompiledPlate } from "@/domain/compile/compile"
import {
  cutsPart,
  materialCheckRequest,
  materialDiagnostics,
} from "@/domain/design-rules/material-rules"
import { blocking } from "@/domain/diagnostics"
import type { Diagnostic } from "@/domain/diagnostics"
import type { Plate } from "@/domain/plate/plate"
import { toViewerPlate } from "@/features/viewer/viewer-plate"
import { fingerprint } from "@/lib/fingerprint"
import { checkProgramMaterial } from "./material-check"

/** What checking a plate's program against the part it cuts gives. */
export type MaterialCheck =
  /** The plate does not compile, or not with all its parts. */
  | { readonly status: "waiting" }
  | { readonly status: "checking" }
  /** The check itself failed, such as by taking too long. */
  | { readonly status: "failed"; readonly retry: () => void }
  | { readonly status: "ready"; readonly diagnostics: readonly Diagnostic[] }

/**
 * Checks a plate's program against the parts it cuts out of models, off the main thread; null for
 * a plate that cuts none. What it finds is kept as long as the program, the tools and the stock
 * stay the same, so showing the tab again does not check again.
 */
export function useMaterialCheck(
  plate: Plate | null,
  compiled: CompiledPlate | null
): MaterialCheck | null {
  const library = useWorkspace((state) => state.tools)
  const subject = useMemo(() => {
    if (!plate || !cutsPart(plate)) return null
    if (
      !compiled ||
      compiled.mode === "empty" ||
      blocking(compiled.diagnostics).length
    )
      return "waiting"
    const request = materialCheckRequest(
      plate,
      compiled,
      toViewerPlate(plate, compiled, library).tools.map((run) => ({
        segmentStart: run.segmentStart,
        segmentEnd: run.segmentEnd,
        flutes:
          run.shape?.parts.find((part) => part.role === "flutes")?.outline ??
          null,
      }))
    )
    if (!request) return "waiting"
    const { source } = compiled.program
    return {
      plate,
      compiled,
      source,
      request,
      key: fingerprint(`${source}\n${JSON.stringify(request)}`),
    }
  }, [plate, compiled, library])
  const checked = typeof subject === "object" ? subject : null
  const { data, isError, refetch } = useQuery({
    queryKey: ["material-check", checked?.key ?? "none"],
    queryFn: async ({ signal }) => {
      if (!checked) return []
      return checkProgramMaterial(checked.source, checked.request, signal)
    },
    enabled: checked !== null,
    staleTime: Infinity,
    gcTime: Infinity,
  })
  const diagnostics = useMemo(
    () =>
      checked && data
        ? materialDiagnostics(data, checked.plate, checked.compiled)
        : null,
    [checked, data]
  )
  if (subject === null) return null
  if (subject === "waiting") return { status: "waiting" }
  if (diagnostics) return { status: "ready", diagnostics }
  if (isError) return { status: "failed", retry: () => void refetch() }
  return { status: "checking" }
}
