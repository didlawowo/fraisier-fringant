import { useTranslation } from "react-i18next"
import { OptionSelect } from "@/components/option-select"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { BoundedMeasurementInput } from "@/components/workspace/coordinate-input"
import { DIMENSION_AXES } from "@/components/workspace/measurement-input"
import { kitForSetup } from "@/domain/fixtures/catalog"
import { PHOTO_MATERIALS } from "@/domain/plate/photo-plates"
import type { PlateSetup } from "@/domain/plate/plate"
import { UNSPECIFIED_STOCK_NAME } from "@/domain/stock/stock"
import type { Stock } from "@/domain/stock/stock"
import { measuredTradeSize } from "@/domain/stock/trade-size"
import { shownNumber } from "@/i18n/renderer"

/** The stock's own name or material, when it is none of those offered. */
const OWN = "own"

/** The stock's size, each at most the machine's work area along its axis. */
const DIMENSIONS = [
  { key: "width", labelKey: "stock.width", axis: 0 },
  { key: "depth", labelKey: "stock.depth", axis: 1 },
  { key: "height", labelKey: "stock.height", axis: 2 },
] as const

/** The common size near a side that was seen or measured, one click away; nothing for a whole one. */
function TradeSize({
  dimension,
  value,
  disabled,
  onChoose,
}: {
  dimension: string
  value: number
  disabled?: boolean
  onChoose: (value: number) => void
}) {
  const { t } = useTranslation("prepare")
  const size = measuredTradeSize(value)
  if (size === null) return null
  const text = shownNumber(size)
  return (
    <Button
      variant="outline"
      size="sm"
      className="shrink-0"
      disabled={disabled}
      aria-label={t("stock.tradeSizeAria", { dimension, size: text })}
      title={t("stock.tradeSizeTitle")}
      onClick={() => onChoose(size)}
    >
      <span className="font-numeric">{text}</span> mm
    </Button>
  )
}

/** The stock's width, depth and height, one to a line. */
export function StockSizeFields({
  id,
  setup,
  stock,
  disabled,
  onChange,
}: {
  /** What the fields' ids start with. */
  id: string
  /** The setup the stock is in, whose machine bounds its size. */
  setup: PlateSetup
  stock: Stock
  disabled?: boolean
  onChange: (stock: Stock) => void
}) {
  const { t } = useTranslation("prepare")
  const { workArea } = kitForSetup(setup)
  return DIMENSIONS.map(({ key, labelKey, axis }) => (
    <Field key={key} orientation="horizontal">
      <FieldLabel htmlFor={`${id}-${key}`} className="w-20 shrink-0">
        {t(labelKey)}
      </FieldLabel>
      <BoundedMeasurementInput
        id={`${id}-${key}`}
        axis={DIMENSION_AXES[key]}
        unit="mm"
        label={t("stock.dimensionAria", { dimension: t(labelKey) })}
        min={0.01}
        max={workArea[axis]}
        disabled={disabled}
        value={stock[key]}
        onCommit={(value) => onChange({ ...stock, [key]: value })}
      />
      {key !== "height" && (
        <TradeSize
          dimension={t(labelKey)}
          value={stock[key]}
          disabled={disabled}
          onChoose={(value) => onChange({ ...stock, [key]: value })}
        />
      )}
    </Field>
  ))
}

/**
 * What the stock is made of, by the materials tools have rates for. It takes the material's name
 * with it, as that is what tells brass from aluminium, and its colour.
 */
export function StockMaterialSelect({
  id,
  stock,
  disabled,
  onChange,
}: {
  id: string
  stock: Stock
  disabled?: boolean
  onChange: (stock: Stock) => void
}) {
  const { t } = useTranslation("prepare")
  const known = PHOTO_MATERIALS.find(
    ({ name, material }) => name === stock.name && material === stock.material
  )
  const own =
    stock.name === UNSPECIFIED_STOCK_NAME ? stock.material : stock.name
  return (
    <OptionSelect
      id={id}
      aria-label={t("stock.materialField")}
      options={[
        ...(known ? [] : [{ value: OWN, label: own }]),
        ...PHOTO_MATERIALS.map(({ id: value, name }) => ({
          value,
          label: name,
        })),
      ]}
      value={known?.id ?? OWN}
      disabled={disabled}
      onValueChange={(value) => {
        const chosen = PHOTO_MATERIALS.find((item) => item.id === value)
        if (!chosen) return
        const { name, material, color } = chosen
        onChange({ ...stock, name, material, color })
      }}
      className="w-full"
    />
  )
}
