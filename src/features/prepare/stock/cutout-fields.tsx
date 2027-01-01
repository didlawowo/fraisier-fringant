import { useId, useState } from "react"
import { useForm } from "@tanstack/react-form"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { defaultCutout } from "@/domain/stock/cutout-handles"
import { STOCK_CUTOUT_LIMIT, StockSchema } from "@/domain/stock/stock"
import type { Stock, StockCutout } from "@/domain/stock/stock"
import { cutoutName } from "./cutout-name"

const FIELDS = [
  { key: "x", label: "stock.cutoutX" },
  { key: "y", label: "stock.cutoutY" },
  { key: "width", label: "stock.width" },
  { key: "depth", label: "stock.depth" },
] as const

const fieldValue = (value: number) => (Number.isNaN(value) ? "" : value)

/** One draft cut, committed only when the entire stock remains valid. */
function CutoutForm({
  name,
  cut,
  disabled,
  selected,
  dragged,
  onSelect,
  onSave,
  onRemove,
}: {
  /** What tells it from the stock's other cutouts. */
  name: string
  cut: StockCutout
  disabled?: boolean
  selected?: boolean
  /** The cut as it is being dragged in the 3D view, shown until it is released. */
  dragged?: StockCutout
  onSelect?: () => void
  onSave: (cut: StockCutout) => string | null
  onRemove: () => void
}) {
  const { t } = useTranslation("prepare")
  const id = useId()
  const [error, setError] = useState<string | null>(null)
  const form = useForm({
    defaultValues: cut,
    onSubmit: ({ value }) => setError(onSave(value)),
  })
  return (
    <form
      className={
        selected
          ? "flex flex-col gap-2 rounded-md bg-muted/40 p-2"
          : "flex flex-col gap-2"
      }
      data-selected={selected || undefined}
      onFocusCapture={onSelect}
      onPointerDown={onSelect}
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
      noValidate
    >
      <FieldTitle>{name}</FieldTitle>
      <FieldGroup className="grid grid-cols-2 gap-2">
        {FIELDS.map(({ key, label }) => (
          <form.Field key={key} name={key}>
            {(field) => (
              <Field data-invalid={!!error}>
                <FieldLabel htmlFor={`${id}-${key}`}>
                  {t(label)} (mm)
                </FieldLabel>
                <Input
                  id={`${id}-${key}`}
                  type="number"
                  step="any"
                  className="font-numeric"
                  disabled={disabled}
                  aria-invalid={!!error}
                  value={fieldValue(dragged?.[key] ?? field.state.value)}
                  onBlur={field.handleBlur}
                  onChange={(event) =>
                    field.handleChange(event.currentTarget.valueAsNumber)
                  }
                />
              </Field>
            )}
          </form.Field>
        ))}
      </FieldGroup>
      {error && <FieldError>{error}</FieldError>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="outline" disabled={disabled}>
          {t("stock.saveCutout")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={disabled}
          onClick={onRemove}
        >
          {t("stock.removeCutout")}
        </Button>
      </div>
    </form>
  )
}

/** Shared by the inspector and stock dialog; only complete, valid cuts are saved. */
export function CutoutFields({
  stock,
  disabled,
  onChange,
  selectedIndex = null,
  dragged = null,
  onSelect,
}: {
  stock: Stock
  disabled?: boolean
  onChange: (stock: Stock) => void
  selectedIndex?: number | null
  /** The selected cut while it is dragged in the 3D view. */
  dragged?: StockCutout | null
  onSelect?: (index: number | null) => void
}) {
  const { t } = useTranslation("prepare")
  const cuts = stock.cutouts ?? []
  const initialCutout = defaultCutout(stock)
  const cannotAdd =
    disabled || cuts.length >= STOCK_CUTOUT_LIMIT || !initialCutout
  const save = (cutouts: StockCutout[]) => {
    const next = { ...stock, cutouts: cutouts.length ? cutouts : undefined }
    const result = StockSchema.safeParse(next)
    if (!result.success) return result.error.issues[0].message
    onChange(result.data)
    return null
  }
  return (
    <FieldSet>
      <FieldLegend>{t("stock.cutouts")}</FieldLegend>
      {cuts.map((cut, index) => (
        <CutoutForm
          key={`${index}:${JSON.stringify(cut)}`}
          name={cutoutName(t, index)}
          cut={cut}
          disabled={disabled}
          selected={selectedIndex === index}
          dragged={(selectedIndex === index && dragged) || undefined}
          onSelect={() => onSelect?.(index)}
          onSave={(value) =>
            save(cuts.map((item, i) => (i === index ? value : item)))
          }
          onRemove={() => {
            const error = save(cuts.filter((_, i) => i !== index))
            if (error) return
            if (selectedIndex === index) onSelect?.(null)
            else if (selectedIndex !== null && selectedIndex > index)
              onSelect?.(selectedIndex - 1)
          }}
        />
      ))}
      <Button
        type="button"
        variant="outline"
        disabled={cannotAdd}
        onClick={() => {
          if (initialCutout && !save([...cuts, initialCutout]))
            onSelect?.(cuts.length)
        }}
      >
        {t("stock.addCutout")}
      </Button>
    </FieldSet>
  )
}
