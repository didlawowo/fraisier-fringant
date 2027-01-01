import { useId, useState } from "react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { OptionSelect } from "@/components/option-select"
import { BoundedMeasurementInput } from "@/components/workspace/coordinate-input"
import {
  cutDepth,
  dimensions,
  loosePartRisk,
  reshape,
} from "@/domain/cutting/contour-setup"
import type { ContourSource } from "@/domain/cutting/source"
import type { Plate } from "@/domain/plate/plate"
import { shownNumber, shownText } from "@/i18n/renderer"
import { useContour } from "./use-contour"
import { usePlacedByPhoto } from "./use-placed-by-photo"
import { ToolSettings } from "./tool-settings"
import { CentreCheck } from "./centre-check"

/** A shape is placed first; the tool and the centre come once it is where it should be. */
const steps = ["place", "settings", "centre"] as const
type Step = (typeof steps)[number]

export function ContourEditor({ plate, id }: { plate: Plate; id: string }) {
  const { t } = useTranslation("prepare")
  const contour = useContour(plate, id)
  const placedByPhoto = usePlacedByPhoto(plate)
  const [step, go] = useState<Step>("place")
  const [editing, edit] = useState(false)
  const uid = useId()
  const stock = plate.setup.stock
  if (!contour || !stock) return null
  const { source, tool, commit } = contour
  const { shape, tabs, keep, overcut } = source
  const circle = shape.kind === "circle"
  const size = dimensions(shape)
  function update(next: ContourSource, diameter = tool?.diameter) {
    if (
      next.shape.kind === "rectangle" &&
      next.keep === "outside" &&
      diameter
    ) {
      next = {
        ...next,
        shape: {
          ...next.shape,
          cornerRadius: Math.max(next.shape.cornerRadius ?? 0, diameter / 2),
        },
      }
    }
    return next
  }
  const fields = ["x", "y", "width", "height"] as const
  return (
    <Tabs value={step} onValueChange={(value: Step) => go(value)}>
      <TabsList className="w-full" aria-label={t("cut.title")}>
        {steps.map((item, index) => (
          <TabsTrigger key={item} value={item}>
            {t(`cut.step.${item}`, { number: index + 1 })}
          </TabsTrigger>
        ))}
      </TabsList>
      <TabsContent value="place" className="flex flex-col gap-4">
        {placedByPhoto && <p>{t("cut.photo")}</p>}
        <p>{t("cut.legend")}</p>
        <FieldGroup className="grid grid-cols-2 gap-2">
          {fields.map((key) => {
            if (circle && key === "height") return null
            const label = t(
              `cut.${circle && key === "width" ? "diameter" : key}`
            )
            return (
              <Field key={key}>
                <FieldLabel htmlFor={uid + key}>{label}</FieldLabel>
                <BoundedMeasurementInput
                  label={label}
                  id={uid + key}
                  value={size[key]}
                  unit="mm"
                  axis={key === "y" || key === "height" ? "Y" : "X"}
                  min={key === "width" || key === "height" ? 0.001 : undefined}
                  onCommit={(value) =>
                    commit({
                      ...source,
                      shape: reshape(shape, { [key]: value }),
                    })
                  }
                />
              </Field>
            )
          })}
        </FieldGroup>
        <Button onClick={() => go("settings")}>
          {t("cut.step.toSettings")}
        </Button>
      </TabsContent>
      <TabsContent value="settings" keepMounted className="flex flex-col gap-4">
        <Field>
          <FieldLabel>{t("cut.keep")}</FieldLabel>
          <OptionSelect<ContourSource["keep"]>
            aria-label={t("cut.keep")}
            value={keep}
            options={[
              { value: "inside", label: t(circle ? "cut.inside" : "cut.rect") },
              { value: "outside", label: t("cut.outside") },
            ]}
            onValueChange={(value) =>
              commit(update({ ...source, keep: value }))
            }
          />
        </Field>
        <Field>
          <FieldLabel htmlFor={uid}>{t("cut.tabs")}</FieldLabel>
          <BoundedMeasurementInput
            id={uid}
            label={t("cut.tabs")}
            unit=""
            axis="Z"
            value={tabs.count}
            min={0}
            onCommit={(count) =>
              commit({ ...source, tabs: { ...tabs, count: Math.round(count) } })
            }
          />
        </Field>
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
              if (
                commit(
                  update({ ...source, ...values }, selected.diameter),
                  selected.id
                )
              )
                edit(false)
            }}
          />
        )}
        <Button onClick={() => go("centre")}>{t("cut.step.toCentre")}</Button>
      </TabsContent>
      <TabsContent value="centre" keepMounted className="flex flex-col gap-4">
        <CentreCheck contour={contour} editing={editing} />
      </TabsContent>
    </Tabs>
  )
}
