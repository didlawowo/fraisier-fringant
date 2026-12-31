import type { Operation } from "../operations/operation"
import type { Plate } from "../plate/plate"
import { COORDINATE_LIMIT } from "../primitives"
import type { Tool } from "../tools/tool"

export function boundTool(
  operation: Operation,
  local: number,
  plate: Plate,
  tools: readonly Tool[]
): Tool | undefined {
  const number = operation.tools.find(
    (binding) => binding.local === local
  )?.plate
  const entry = plate.tools.find((item) => item.number === number)
  return tools.find((tool) => tool.id === entry?.toolId)
}

/** The assembly gauge length is measured from the tip, the holder gauge length from its nose. */
export function holderGeometry(tool: Tool, diameter: number) {
  const assembly = tool.geometry.assemblyGaugeLength
  const gauge = tool.holder?.gaugeLength
  const stickout =
    assembly != null && gauge != null && assembly > gauge
      ? assembly - gauge
      : null
  const segments = tool.holder?.segments ?? []
  const diameters = segments.flatMap((segment) => [
    segment.lowerDiameter,
    segment.upperDiameter,
  ])
  const holderDiameter =
    diameters.length && diameters.every((value) => value != null && value > 0)
      ? Math.max(...diameters.map((value) => value ?? 0))
      : null
  return {
    // When uncertain, still check the cutter along its whole possible length. Do not claim
    // a holder clearance from a nominal or invented stickout or diameter.
    stickout: stickout ?? COORDINATE_LIMIT,
    holderDiameter: holderDiameter ?? diameter,
    known: stickout !== null && holderDiameter !== null,
  }
}
