import { EndType, JoinType, areaD, inflatePathsD } from "clipper2-ts"
import { surfaceMaterialOf } from "../../materials/surface-material"
import type { Operation } from "../../operations/operation"
import type { Plate } from "../../plate/plate"
import type { Stock } from "../../stock/stock"
import type { Tool } from "../../tools/tool"
import { toolKindKey } from "../../tools/tool"
import { isProbeSlot, lowestFree } from "../../tools/tool-table"
import { cutters, missingRates, startingRates } from "../contour-setup"
import type { Rates } from "../contour-setup"
import type { PartFace, PartShape, PartSource } from "./source"

/** The model and the stock are one thickness when they differ by less, mm. */
const SAME_THICKNESS = 0.01
/** What a sheet sold as one thickness may measure more or less, mm. */
const SHEET_TOLERANCE = 0.5

/** A part's two faces are the stock's: how its thickness and the model's go together. */
export function thicknessFit(
  shape: PartShape,
  stock: Stock
): "same" | "close" | "different" {
  const gap = Math.abs(shape.height - stock.height)
  if (gap <= SAME_THICKNESS) return "same"
  return gap <= SHEET_TOLERANCE ? "close" : "different"
}

/** The part at the stock's thickness, its levels as deep as they were. */
export const atStockThickness = (
  shape: PartShape,
  stock: Stock
): PartShape => ({ ...shape, height: stock.height })

/** Whether a level lies as deep as the stock is thick, or deeper: nothing would be left there. */
export const deeperThanStock = (shape: PartShape, stock: Stock) =>
  shape.levels.some(({ depth }) => depth >= stock.height)

/** Whether a tool's flutes reach through the stock; unknown flutes are taken as they are. */
const cutsThrough = ({ geometry }: Tool, stock: Stock) =>
  geometry.fluteLength == null || geometry.fluteLength > stock.height

/**
 * What follows a tool's flutes down a cut too deep for them: a shank wider than the cut, which
 * hits its edges, or one that may rub in it. Null when the flutes or a slimmer neck reach, or
 * when their length is not known.
 */
export function followsFlutes(
  { diameter, geometry }: Pick<Tool, "diameter" | "geometry">,
  depth: number
): "wider" | "rubs" | null {
  const { fluteLength, shankDiameter, shoulderLength, shoulderDiameter } =
    geometry
  if (diameter == null || fluteLength == null || fluteLength >= depth)
    return null
  const neck = shoulderDiameter ?? diameter
  if (neck > diameter) return "wider"
  if (shoulderLength != null && shoulderLength >= depth)
    return neck < diameter ? null : "rubs"
  return shankDiameter != null && shankDiameter > diameter ? "wider" : "rubs"
}

/** Corners rounder than this leave metal at the foot of a wall that shows, mm. */
const SHARP_CORNER = 0.05

/** Whether a tool's ball or rounded corners leave metal at the foot of the walls it cuts. */
export const roundsFeet = ({
  kind,
  geometry,
}: Pick<Tool, "kind" | "geometry">) =>
  /\bball\b/.test(toolKindKey(kind)) ||
  (geometry.cornerRadius ?? 0) > SHARP_CORNER

/** The holes of every level leave a cutter of this diameter as much room again to move. */
function fitsHoles(shape: PartShape, diameter: number) {
  return shape.levels.every(({ rings }) =>
    rings.every((ring) => {
      const path = ring.map(([x, y]) => ({ x, y }))
      if (areaD(path) > 0) return true
      return (
        inflatePathsD(
          [path.reverse()],
          -diameter,
          JoinType.Round,
          EndType.Polygon
        ).length > 0
      )
    })
  )
}

/**
 * The tool proposed for a part: one the plate already uses, else one meant for the stock's
 * material with rates of its own, else any; the widest that turns easily in the part's holes and
 * wastes little stock around it.
 */
export function suggestedTool(
  shape: PartShape,
  plate: Plate,
  tools: readonly Tool[]
): Tool | undefined {
  const { stock } = plate.setup
  const every = cutters(tools)
  const long = every.filter((tool) => stock && cutsThrough(tool, stock))
  const reaching = long.length ? long : every
  const flat = reaching.filter((tool) => !roundsFeet(tool))
  const all = flat.length ? flat : reaching
  const widest = Math.min(shape.width, shape.depth) / 8
  const handy = all.filter(
    ({ diameter }) => diameter <= widest && fitsHoles(shape, diameter)
  )
  const material = surfaceMaterialOf(stock?.material ?? "")
  const score = (tool: Tool) => {
    const used = plate.tools.some(({ toolId }) => toolId === tool.id)
    const meant =
      material !== null &&
      tool.presets.some(({ name }) => surfaceMaterialOf(name) === material)
    const rated = !missingRates(startingRates(tool, stock)).length
    return (used ? 4 : 0) + (rated ? 2 : 0) + (meant ? 1 : 0)
  }
  // Sorting is stable: the widest stays first among equals.
  const ranked = [...handy].sort((a, b) => score(b) - score(a))
  return ranked.at(0) ?? all.at(-1)
}

/** A part as it is added, before its place in the stock is chosen. */
export function initialPart(
  shape: PartShape,
  model: { id: string | null; name: string; face: PartFace },
  plate: Plate,
  stock: Stock,
  tool: Tool,
  values: Rates
): PartSource {
  const held = plate.tools.find(
    ({ number, toolId }) =>
      toolId === tool.id && number !== null && !isProbeSlot(number)
  )
  return {
    kind: "part",
    model,
    shape: atStockThickness(shape, stock),
    position: [stock.width / 2, stock.depth / 2],
    rotation: 0,
    tool:
      held?.number ??
      lowestFree(new Set(plate.tools.map(({ number }) => number))),
    overcut: 0.1,
    safeHeight: 5,
    margin: 0.5,
    tabs: { count: 4, width: 3, height: Math.min(stock.height / 3, 1) },
    ...values,
  }
}

/**
 * The plate and the source to ask about a part's place: the source selects the tool by its
 * number in the plate's table, and the plate's operation, where there is one, holds that source.
 */
export function placing(
  plate: Plate,
  source: PartSource,
  toolId: string | null,
  operation: Operation | null
): { plate: Plate; source: PartSource } {
  const bound = operation?.tools.find(
    ({ local }) => local === source.tool
  )?.plate
  const tool = bound ?? source.tool
  const placed: PartSource = { ...source, tool }
  return {
    source: placed,
    plate: {
      ...plate,
      tools: [
        ...plate.tools.filter(({ number }) => number !== tool),
        { number: tool, toolId },
      ],
      operations: plate.operations.map((item) =>
        item.id === operation?.id
          ? {
              ...item,
              source: placed,
              tools: [{ local: tool, plate: tool }],
            }
          : item
      ),
    },
  }
}
