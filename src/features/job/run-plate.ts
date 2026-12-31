import { compilePlate } from "@/domain/compile/compile"
import { diagnosticOperation } from "@/domain/diagnostics"
import { checkNeighbours } from "@/domain/cutting/neighbours"
import { kitForPlate } from "@/domain/fixtures/catalog"
import { activePlate } from "@/domain/plate/active"
import type { Plate } from "@/domain/plate/plate"
import type { Tool } from "@/domain/tools/tool"

/**
 * A rejected contour or part has no NC. Compile again with the real shared clamps in bed
 * coordinates, never by dropping diagnostics from an incomplete program.
 * Keep the original setup for the neighbour check and leave the project untouched.
 */
export function runPlate(
  selected: Plate,
  plates: readonly Plate[],
  tools: readonly Tool[]
) {
  const plate = activePlate(selected)
  const cuts = plate.operations.filter(
    ({ source }) => source.kind === "contour" || source.kind === "part"
  )
  if (!cuts.length) return { plate, neighbours: [] }
  const { diagnostics: neighbours, holdingOverrides } = checkNeighbours(
    plate,
    plates,
    tools,
    kitForPlate(plate)
  )
  if (!cuts.some((op) => holdingOverrides[op.id])) return { plate, neighbours }
  // A clamp can hold the outside of one cut and the inside of another.
  // Never let recompilation credit the second cut with the first one's contact.
  const unheld = compilePlate(plate, tools).diagnostics.filter((d) => {
    if (d.code !== "contour-stock-not-held" && d.code !== "part-stock-not-held")
      return false
    const id = diagnosticOperation(d)
    return id === null || holdingOverrides[id] !== true
  })
  const clamps = plates.flatMap((other) => {
    if (other.id === plate.id) return []
    return other.setup.fixtures.filter(
      (f) =>
        f.enabled &&
        f.definition.kind === "clamp" &&
        !f.fromPhoto &&
        !f.heightUnknown
    )
  })
  const setup = {
    ...plate.setup,
    fixtures: [...plate.setup.fixtures, ...clamps],
  }
  const projected = { ...plate, setup }
  const reviewed = compilePlate(projected, tools)
  const missing = unheld.filter(
    (error) =>
      !reviewed.diagnostics.some(
        (d) =>
          d.code === error.code &&
          diagnosticOperation(d) === diagnosticOperation(error)
      )
  )
  return { plate: projected, neighbours: [...neighbours, ...missing] }
}
