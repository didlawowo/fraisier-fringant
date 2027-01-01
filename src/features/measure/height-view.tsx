import { useState } from "react"
import { useTranslation } from "react-i18next"
import { CircleAlert } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { FieldDescription } from "@/components/ui/field"
import { Slider } from "@/components/ui/slider"
import {
  DEFAULT_HEIGHT_MAGNIFICATION,
  MAX_HEIGHT_MAGNIFICATION,
  MIN_HEIGHT_MAGNIFICATION,
  FLAT_RANGE,
  classifyHeights,
  labelPlaces,
  projectHeights,
  projectOutline,
} from "@/domain/probing/tasks/measure/heights"
import type {
  HeightAnalysis,
  ProjectedHeight,
  ProjectedOutline,
} from "@/domain/probing/tasks/measure/heights"
import { boundsOf } from "@/domain/geometry/rect"
import type { Vec2 } from "@/domain/geometry/frame"
import type { PieceReport } from "@/domain/probing/tasks/measure/report"
import { mm } from "./measure-facts"
import type { MeasureT } from "./measure-facts"

function extremeOf(height: number, highest: number, lowest: number): string {
  if (highest === lowest) return ""
  if (height === highest) return "+"
  if (height === lowest) return "−"
  return ""
}

const drawn = (points: readonly Vec2[]) =>
  points.map(([x, y]) => `${x},${y}`).join(" ")

/** The piece level and as its top leans, the raised touches and their heights. */
function HeightDrawing({
  points,
  outline,
  t,
}: {
  points: readonly ProjectedHeight[]
  outline: ProjectedOutline
  t: MeasureT
}) {
  const bounds = boundsOf([
    ...points.flatMap(({ point, base }) => [point, base]),
    ...outline.base,
    ...(outline.top ?? []),
  ])
  if (!points.length || !bounds) return null
  const heights = points.map(({ height }) => height)
  const highest = Math.max(...heights)
  const lowest = Math.min(...heights)
  const spanX = bounds.max[0] - bounds.min[0]
  const spanY = bounds.max[1] - bounds.min[1]
  // The drawing fills the panel's width: marks and text keep their size there on any piece.
  const unit = Math.max(spanX, spanY) / 100
  const padding = 12 * unit
  const labels = labelPlaces(
    points.map(({ point }) => point),
    16 * unit,
    5 * unit
  )
  // Labels raised off one another may rise above the drawing.
  const above = Math.max(
    0,
    bounds.min[1] - Math.min(...labels.map(([, y]) => y))
  )
  return (
    <svg
      role="img"
      aria-label={t("after.reliefView")}
      viewBox={`${bounds.min[0] - padding} ${bounds.min[1] - padding - above} ${spanX + 2 * padding} ${spanY + 2 * padding + above}`}
      className="max-h-80 w-full rounded-md border"
    >
      <polygon
        points={drawn(outline.base)}
        strokeWidth={0.4 * unit}
        strokeDasharray={`${2 * unit}`}
        className="fill-muted stroke-muted-foreground"
      />
      {outline.top && (
        <polygon
          points={drawn(outline.top)}
          strokeWidth={0.6 * unit}
          className="fill-primary/10 stroke-primary"
        />
      )}
      {points.map(({ point, base, height, touch }, index) => {
        const extreme = extremeOf(height, highest, lowest)
        return (
          <g key={`${touch.at[0]} ${touch.at[1]} ${index}`}>
            <line
              x1={base[0]}
              y1={base[1]}
              x2={point[0]}
              y2={point[1]}
              strokeWidth={0.4 * unit}
              className="stroke-muted-foreground"
            />
            <circle
              cx={point[0]}
              cy={point[1]}
              r={1.2 * unit}
              className="fill-primary"
            />
            <text
              x={labels[index][0]}
              y={labels[index][1] - 2.5 * unit}
              fontSize={4.5 * unit}
              textAnchor="middle"
              className="fill-foreground font-numeric"
            >
              {`${extreme} ${mm(height)}`.trim()}
            </text>
            <title>
              {t("after.point", {
                x: touch.at[0].toFixed(0),
                y: touch.at[1].toFixed(0),
                height: mm(height),
              })}
            </title>
          </g>
        )
      })}
    </svg>
  )
}

function HeightMessage({
  analysis,
  t,
}: {
  analysis: HeightAnalysis
  t: MeasureT
}) {
  const range = mm(analysis.range)
  if (analysis.status === "tilted") {
    const side = analysis.side
      ? t(`after.sides.${analysis.side}`)
      : t("after.sideUnknown")
    return (
      <Alert variant="warning">
        <CircleAlert />
        <AlertTitle>{t("after.tiltedTitle")}</AlertTitle>
        <AlertDescription>
          <p>{t("after.tilted", { side, range })}</p>
          <p>{t("after.tiltedCause")}</p>
          <p>{t("after.clean")}</p>
        </AlertDescription>
      </Alert>
    )
  }
  if (analysis.status === "irregular") {
    return (
      <Alert variant="warning">
        <CircleAlert />
        <AlertTitle>{t("after.irregularTitle")}</AlertTitle>
        <AlertDescription>{t("after.irregular", { range })}</AlertDescription>
      </Alert>
    )
  }
  if (analysis.status === "insufficient" && analysis.range > FLAT_RANGE)
    return (
      <Alert variant="warning">
        <CircleAlert />
        <AlertTitle>{t("after.unevenTitle")}</AlertTitle>
        <AlertDescription>
          <p>{t("after.uneven", { range })}</p>
          <p>{t("after.insufficient")}</p>
        </AlertDescription>
      </Alert>
    )
  return (
    <FieldDescription>
      {t(`after.${analysis.status}`, { range })}
    </FieldDescription>
  )
}

/** A read-only relief of the measured top; its magnification is local view state. */
export function HeightView({ report }: { report: PieceReport }) {
  const { t } = useTranslation("measure")
  const [magnification, setMagnification] = useState(
    DEFAULT_HEIGHT_MAGNIFICATION
  )
  const analysis = classifyHeights(report)
  if (!report.top) return null
  const points = projectHeights(report.top.touches, magnification)
  return (
    <div className="flex flex-col gap-2">
      <HeightDrawing
        points={points}
        outline={projectOutline(report, magnification)}
        t={t}
      />
      {analysis.range > 0 && (
        <FieldDescription>{t("after.extremes")}</FieldDescription>
      )}
      <div className="flex items-center gap-3">
        <span className="shrink-0 text-sm">{t("after.reliefSlider")}</span>
        <Slider
          thumbProps={{ "aria-label": t("after.reliefSlider") }}
          min={MIN_HEIGHT_MAGNIFICATION}
          max={MAX_HEIGHT_MAGNIFICATION}
          step={1}
          value={[magnification]}
          onValueChange={(value) =>
            setMagnification(typeof value === "number" ? value : value[0])
          }
        />
        <output className="w-12 text-right font-numeric">
          {magnification}×
        </output>
      </div>
      <FieldDescription>
        {t("after.reliefMagnified", { magnification })}
      </FieldDescription>
      <HeightMessage analysis={analysis} t={t} />
    </div>
  )
}
