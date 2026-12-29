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
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { defaultCutout } from "@/domain/stock/cutout-handles"
import { STOCK_CUTOUT_LIMIT, StockSchema } from "@/domain/stock/stock"
import type { Stock, StockCutout } from "@/domain/stock/stock"

const FIELDS = [
  { key: "x", label: "stock.cutoutX" },
  { key: "y", label: "stock.cutoutY" },
  { key: "width", label: "stock.width" },
  { key: "depth", label: "stock.depth" },
] as const

/** One draft cut, committed only when the entire stock remains valid. */
function CutoutForm({
  cut,
  disabled,
  selected,
  onSelect,
  onSave,
  onRemove,
}: {
  cut: StockCutout
  disabled?: boolean
  selected?: boolean
  onSelect?: () => void
  onSave: (cut: StockCutout) => string | null
  onRemove?: () => void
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
                  value={
                    Number.isNaN(field.state.value) ? "" : field.state.value
                  }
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
          {t(onRemove ? "stock.saveCutout" : "stock.addCutout")}
        </Button>
        {onRemove && (
          <Button
            type="button"
            variant="ghost"
            disabled={disabled}
            onClick={onRemove}
          >
            {t("stock.removeCutout")}
          </Button>
        )}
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
  onSelect,
}: {
  stock: Stock
  disabled?: boolean
  onChange: (stock: Stock) => void
  selectedIndex?: number | null
  onSelect?: (index: number | null) => void
}) {
  const { t } = useTranslation("prepare")
  const cuts = stock.cutouts ?? []
  const [adding, setAdding] = useState(false)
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
          cut={cut}
          disabled={disabled}
          selected={selectedIndex === index}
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
      {adding ? (
        <CutoutForm
          cut={initialCutout ?? { x: 0, y: 0, width: 1, depth: 1 }}
          disabled={cannotAdd}
          onSave={(value) => {
            const error = save([...cuts, value])
            if (!error) {
              setAdding(false)
              onSelect?.(cuts.length)
            }
            return error
          }}
        />
      ) : (
        <Button
          type="button"
          variant="outline"
          disabled={cannotAdd}
          onClick={() => setAdding(true)}
        >
          {t("stock.addCutout")}
        </Button>
      )}
    </FieldSet>
  )
}
