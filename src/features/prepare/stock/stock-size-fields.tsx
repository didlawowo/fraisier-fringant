import { useTranslation } from "react-i18next"
import { OptionSelect } from "@/components/option-select"
import { Field, FieldLabel } from "@/components/ui/field"
import { BoundedMeasurementInput } from "@/components/workspace/coordinate-input"
import { DIMENSION_AXES } from "@/components/workspace/measurement-input"
import { kitForSetup } from "@/domain/fixtures/catalog"
import type { PlateSetup } from "@/domain/plate/plate"
import { STOCK_MATERIALS, UNSPECIFIED_STOCK_NAME } from "@/domain/stock/stock"
import type { Stock } from "@/domain/stock/stock"

/** The stock's size, each at most the machine's work area along its axis. */
const DIMENSIONS = [
  { key: "width", labelKey: "stock.width", axis: 0 },
  { key: "depth", labelKey: "stock.depth", axis: 1 },
  { key: "height", labelKey: "stock.height", axis: 2 },
] as const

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
    </Field>
  ))
}

/** The stock's material. A stock still called for its unknown material takes the material's name. */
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
  const known = STOCK_MATERIALS.some((material) => material === stock.material)
  const options = [
    ...(known ? [] : [{ value: stock.material, label: stock.material }]),
    ...STOCK_MATERIALS.map((material) => ({
      value: material,
      label: material,
    })),
  ]
  return (
    <OptionSelect
      id={id}
      aria-label={t("stock.materialField")}
      options={options}
      value={stock.material}
      disabled={disabled}
      onValueChange={(material) =>
        onChange({
          ...stock,
          material,
          name: stock.name === UNSPECIFIED_STOCK_NAME ? material : stock.name,
        })
      }
      className="w-full"
    />
  )
}
