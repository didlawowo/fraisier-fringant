import { useId, useState } from "react"
import { useTranslation } from "react-i18next"
import { useForm } from "@tanstack/react-form"
import {
  useSelectedPlate,
  useWorkspace,
} from "@/app/workspace/workspace-context"
import { OptionSelect } from "@/components/option-select"
import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  cutters,
  missingRates,
  rates,
  startingRates,
} from "@/domain/cutting/contour-setup"
import type { Rates } from "@/domain/cutting/contour-setup"
import type { Tool } from "@/domain/tools/tool"
import { shownNumber } from "@/i18n/renderer"

type Apply = (tool: Tool, values: Rates) => void

function RatesForm({
  initial,
  label,
  save,
}: {
  initial: Partial<Rates>
  label: string
  save: (values: Rates) => void
}) {
  const { t } = useTranslation("prepare")
  const id = useId()
  const form = useForm({
    defaultValues: initial,
    onSubmit: ({ value }) => {
      if (!missingRates(value).length) save(value as Rates)
    },
  })
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <FieldGroup className="grid grid-cols-2 gap-2">
        {rates.map((key) => (
          <form.Field name={key} key={key}>
            {(field) => (
              <Field>
                <FieldLabel htmlFor={id + key}>{t(`cut.${key}`)}</FieldLabel>
                <Input
                  className="font-numeric"
                  required
                  type="number"
                  step="any"
                  min={0.000001}
                  id={id + key}
                  value={field.state.value ?? ""}
                  onChange={(event) =>
                    field.handleChange(
                      event.target.value
                        ? event.target.valueAsNumber
                        : undefined
                    )
                  }
                />
              </Field>
            )}
          </form.Field>
        ))}
      </FieldGroup>
      <form.Subscribe selector={(state) => state.values}>
        {(values) => (
          <Button type="submit" disabled={missingRates(values).length > 0}>
            {label}
          </Button>
        )}
      </form.Subscribe>
    </form>
  )
}

export function ToolSettings({
  current,
  values,
  label,
  apply,
}: {
  current?: Tool
  values?: Rates
  /** What applying them does, where it does more. */
  label?: string
  apply: Apply
}) {
  const { t } = useTranslation("prepare")
  const stock = useSelectedPlate()?.setup.stock
  const tools = cutters(useWorkspace((state) => state.tools))
  const [choice, choose] = useState(current?.id)
  const tool = tools.find((item) => item.id === choice) ?? tools.at(0)
  if (!tool) return <p>{t("cut.empty")}</p>
  const initial =
    tool.id === current?.id && values
      ? Object.fromEntries(rates.map((key) => [key, values[key]]))
      : startingRates(tool, stock)
  return (
    <FieldGroup>
      <Field>
        <FieldLabel>{t("cut.tool")}</FieldLabel>
        <OptionSelect
          aria-label={t("cut.tool")}
          className="w-full"
          numeric
          value={tool.id}
          options={tools.map((item) => ({
            value: item.id,
            label: `${item.name} · Ø ${shownNumber(item.diameter)} mm`,
          }))}
          onValueChange={choose}
        />
      </Field>
      <RatesForm
        key={tool.id}
        initial={initial}
        label={label ?? t("cut.apply")}
        save={(settings) => apply(tool, settings)}
      />
    </FieldGroup>
  )
}
