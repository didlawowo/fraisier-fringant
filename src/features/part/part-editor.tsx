import { useId, useState } from "react"
import { useTranslation } from "react-i18next"
import { CopyPlus } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { BoundedMeasurementInput } from "@/components/workspace/coordinate-input"
import { cutDepth, loosePartRisk } from "@/domain/cutting/contour-setup"
import { atStockThickness, thicknessFit } from "@/domain/cutting/part/setup"
import type { PartSource } from "@/domain/cutting/part/source"
import { createOperation } from "@/domain/operations/operation"
import type { Plate } from "@/domain/plate/plate"
import { boundTools } from "@/domain/tools/tool-table"
import { ToolSettings } from "@/features/contour/tool-settings"
import { usePlacedByPhoto } from "@/features/contour/use-placed-by-photo"
import { useAddOperation } from "@/features/prepare/add-operation/use-add-operation"
import { shownNumber, shownText } from "@/i18n/renderer"
import { useCopySpots, usePart } from "./use-part"
import type { Part } from "./use-part"

/** Lays another of the part at the next free place, and says how many the stock still holds. */
function Copies({ part }: { part: Part }) {
  const { t } = useTranslation("prepare")
  const add = useAddOperation()
  const found = useCopySpots(part)
  const spots = found === "failed" ? null : found
  const room = () => {
    if (found === "failed") return t("part.roomFailed")
    return found
      ? t("part.room", { count: found.length })
      : t("part.roomSearching")
  }
  const { plate, operation, source } = part
  const copy = () => {
    const spot = spots?.at(0)
    if (!spot) return
    const { model } = source
    const alike = plate.operations.filter(
      ({ source: other }) =>
        other.kind === "part" &&
        other.model.id === model.id &&
        other.model.name === model.name
    ).length
    add({
      operation: createOperation(
        t("part.copyName", { name: model.name, number: alike + 1 }),
        { ...structuredClone(source), ...spot }
      ),
      preferredTools: boundTools(plate, operation),
    })
  }
  return (
    <div className="flex flex-col gap-1">
      <Button variant="outline" disabled={!spots?.length} onClick={copy}>
        <CopyPlus data-icon="inline-start" />
        {t("part.copy")}
      </Button>
      <p aria-live="polite">{room()}</p>
    </div>
  )
}

export function PartEditor({ plate, id }: { plate: Plate; id: string }) {
  const { t } = useTranslation("prepare")
  const part = usePart(plate, id)
  const placedByPhoto = usePlacedByPhoto(plate)
  const [editing, edit] = useState(false)
  const uid = useId()
  const stock = plate.setup.stock
  if (!part || !stock) return null
  const { source, tool, commit } = part
  const { position, rotation, tabs, overcut } = source
  const fields: {
    key: "x" | "y" | "rotation" | "tabs"
    value: number
    unit: string
    axis: "X" | "Y" | "Z"
    min?: number
    max?: number
    change: (value: number) => PartSource
  }[] = [
    {
      key: "x",
      value: position[0],
      unit: "mm",
      axis: "X",
      change: (x) => ({ ...source, position: [x, position[1]] }),
    },
    {
      key: "y",
      value: position[1],
      unit: "mm",
      axis: "Y",
      change: (y) => ({ ...source, position: [position[0], y] }),
    },
    {
      key: "rotation",
      value: rotation,
      unit: "°",
      axis: "Z",
      min: -360,
      max: 360,
      change: (turned) => ({ ...source, rotation: turned }),
    },
    {
      key: "tabs",
      value: tabs.count,
      unit: "",
      axis: "Z",
      min: 0,
      max: 1000,
      change: (count) => ({
        ...source,
        tabs: { ...tabs, count: Math.round(count) },
      }),
    },
  ]
  const labels = {
    x: t("cut.x"),
    y: t("cut.y"),
    rotation: t("part.rotation"),
    tabs: t("cut.tabs"),
  }
  return (
    <FieldGroup>
      {placedByPhoto && <p>{t("part.photo")}</p>}
      <p>{t("part.legend")}</p>
      {thicknessFit(source.shape, stock) === "close" && (
        <Button
          variant="outline"
          onClick={() =>
            commit({ ...source, shape: atStockThickness(source.shape, stock) })
          }
        >
          {t("part.takeThickness", { stock: shownNumber(stock.height, 2) })}
        </Button>
      )}
      <Copies part={part} />
      <FieldGroup className="grid grid-cols-2 gap-2">
        {fields.map(({ key, value, unit, axis, min, max, change }) => (
          <Field key={key}>
            <FieldLabel htmlFor={uid + key}>{labels[key]}</FieldLabel>
            <BoundedMeasurementInput
              id={uid + key}
              label={labels[key]}
              value={value}
              unit={unit}
              axis={axis}
              min={min}
              max={max}
              onCommit={(next) => commit(change(next))}
            />
          </Field>
        ))}
      </FieldGroup>
      {loosePartRisk(tabs.count) && <p role="alert">{t("cut.risk")}</p>}
      <p className="font-numeric">
        {t("cut.depth", {
          total: shownNumber(cutDepth(stock, overcut), 4),
          stock: shownNumber(stock.height, 4),
          extra: shownNumber(overcut, 4),
        })}
      </p>
      <p className="font-numeric">
        {tool?.diameter &&
          `${shownText(tool.name)} · Ø ${shownNumber(tool.diameter)} mm`}
      </p>
      <Button variant="outline" onClick={() => edit(!editing)}>
        {t(editing ? "cut.cancel" : "cut.edit")}
      </Button>
      {editing && (
        <ToolSettings
          current={tool}
          values={source}
          apply={(selected, values) => {
            if (commit({ ...source, ...values }, selected.id)) edit(false)
          }}
        />
      )}
    </FieldGroup>
  )
}
