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
  classifyHeights,
  projectHeights,
} from "@/domain/probing/tasks/measure/heights"
import type {
  HeightAnalysis,
  ProjectedHeight,
} from "@/domain/probing/tasks/measure/heights"
import type { PieceReport } from "@/domain/probing/tasks/measure/report"
import { mm } from "./measure-facts"
import type { MeasureT } from "./measure-facts"

function extremeOf(height: number, highest: number, lowest: number): string {
  if (height === highest && height === lowest) return "+/−"
  if (height === highest) return "+"
  if (height === lowest) return "−"
  return ""
}

/** The raised touches, their heights, and non-colour markers for the extremes. */
function HeightDrawing({
  points,
  t,
}: {
  points: readonly ProjectedHeight[]
  t: MeasureT
}) {
  if (!points.length) return null
  const heights = points.map(({ height }) => height)
  const highest = Math.max(...heights)
  const lowest = Math.min(...heights)
  const all = points.flatMap(({ point, base }) => [point, base])
  const xs = all.map(([x]) => x)
  const ys = all.map(([, y]) => y)
  const padding = 10
  const minX = Math.min(...xs) - padding
  const minY = Math.min(...ys) - padding
  const width = Math.max(...xs) - Math.min(...xs) + 2 * padding
  const height = Math.max(...ys) - Math.min(...ys) + 2 * padding
  const centreX =
    points.reduce((sum, point) => sum + point.point[0], 0) / points.length
  const centreY =
    points.reduce((sum, point) => sum + point.point[1], 0) / points.length
  const surface = [...points].sort(
    (a, b) =>
      Math.atan2(a.point[1] - centreY, a.point[0] - centreX) -
      Math.atan2(b.point[1] - centreY, b.point[0] - centreX)
  )
  return (
    <svg
      role="img"
      aria-label={t("after.reliefView")}
      viewBox={`${minX} ${minY} ${width} ${height}`}
      className="max-h-80 w-full rounded-md border"
    >
      <polygon
        points={surface.map(({ point: [x, y] }) => `${x},${y}`).join(" ")}
        className="fill-primary/10 stroke-primary"
      />
      {points.map((point, index) => {
        const [x, y] = point.point
        const [baseX, baseY] = point.base
        const extreme = extremeOf(point.height, highest, lowest)
        return (
          <g key={`${point.touch.at[0]} ${point.touch.at[1]} ${index}`}>
            <line
              x1={baseX}
              y1={baseY}
              x2={x}
              y2={y}
              className="stroke-muted-foreground/60"
            />
            <circle
              cx={baseX}
              cy={baseY}
              r={1.5}
              className="fill-muted-foreground"
            />
            <circle
              cx={x}
              cy={y}
              r={2.5}
              className="fill-primary stroke-background"
              data-extreme={extreme || undefined}
            />
            <text
              x={x + 3}
              y={y - 2}
              fontSize={3}
              className="fill-foreground font-numeric"
            >
              {mm(point.height)}
            </text>
            {extreme && (
              <text
                x={x - 4}
                y={y + 4}
                fontSize={4}
                className="fill-foreground font-numeric"
              >
                {extreme}
              </text>
            )}
            <title>
              {t("after.point", {
                x: point.touch.at[0].toFixed(0),
                y: point.touch.at[1].toFixed(0),
                height: mm(point.height),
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
      <HeightDrawing points={points} t={t} />
      <FieldDescription>{t("after.extremes")}</FieldDescription>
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
