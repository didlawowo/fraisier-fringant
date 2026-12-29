import { useTranslation } from "react-i18next"
import type { Vec2 } from "@/domain/geometry/frame"
import { estimateOf } from "@/domain/probing/tasks/measure/estimate"
import type { MeasureProgram } from "@/domain/probing/tasks/measure/sequence"
import type { Touch } from "@/domain/probing/tasks/measure/shots"
import { pieceWalls } from "@/domain/probing/tasks/measure/walls"
import type { Piece } from "@/domain/probing/tasks/measure/walls"
import type { World } from "@/domain/probing/tasks/measure/world"
import { stockFootprint } from "@/domain/stock/footprint"

/** Bed shown around the work area, mm. */
const MARGIN = 8

const target = ({ wall, across, expected }: Touch): Vec2 => {
  const at = (expected[0] + expected[1]) / 2
  return wall.axis === 0 ? [at, across] : [across, at]
}

/** A piece as known so far, turned about its middle; its cut-outs show the bed. */
function PieceShape({ piece, ball }: { piece: Piece; ball: number }) {
  const estimate = estimateOf(piece, ball)
  const { centre, corner, turn } = estimate
  const cells = stockFootprint({
    width: estimate.width.value,
    depth: estimate.depth.value,
    cutouts: estimate.cutouts,
  })
  return (
    <g
      transform={`rotate(${turn ?? 0} ${centre[0]} ${centre[1]})`}
      className="fill-muted-foreground/25"
    >
      {cells.map((cell) => (
        <rect
          key={`${cell.x} ${cell.y}`}
          x={corner[0] + cell.x}
          y={corner[1] + cell.y}
          width={cell.width}
          height={cell.depth}
        />
      ))}
    </g>
  )
}

/** The bed from above: the pieces, what the probe keeps off, the points to touch and touched. */
export function MeasureMap({
  world,
  programs,
}: {
  world: World
  programs: readonly MeasureProgram[]
}) {
  const { t } = useTranslation("measure")
  const { min, max } = world.area
  const planned = programs.flatMap(({ shots }) =>
    shots.flatMap(({ touches }) => touches.map(target))
  )
  const touched = world.pieces.flatMap((piece) => [
    ...pieceWalls(piece).flatMap(({ axis, readings }) =>
      readings.map(({ at, across }): Vec2 =>
        axis === 0 ? [at, across] : [across, at]
      )
    ),
    ...piece.tops.map(({ at }) => at),
  ])
  const width = max[0] - min[0] + 2 * MARGIN
  const height = max[1] - min[1] + 2 * MARGIN
  return (
    <svg
      role="img"
      aria-label={t("map")}
      viewBox={`${min[0] - MARGIN} ${-max[1] - MARGIN} ${width} ${height}`}
      className="w-full rounded-md border"
    >
      {/* The bed's Y goes up, the drawing's goes down. */}
      <g transform="scale(1 -1)">
        {world.pieces.map((piece) => (
          <PieceShape key={piece.plateId} piece={piece} ball={world.ball} />
        ))}
        {world.obstacles.map((obstacle, index) => (
          <polygon
            key={index}
            points={obstacle.outline.map(([x, y]) => `${x},${y}`).join(" ")}
            className="fill-warning/40"
          />
        ))}
        {planned.map(([x, y], index) => (
          <circle
            key={index}
            cx={x}
            cy={y}
            r={2}
            className="fill-none stroke-primary"
          />
        ))}
        {touched.map(([x, y], index) => (
          <circle key={index} cx={x} cy={y} r={2} className="fill-primary" />
        ))}
      </g>
    </svg>
  )
}
