import { Pencil, Trash2 } from "lucide-react"
import { useTranslation } from "react-i18next"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSet,
} from "@/components/ui/field"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { ColorField } from "@/components/color-field"
import { OptionSelect } from "@/components/option-select"
import { BoundedMeasurementInput } from "@/components/workspace/coordinate-input"
import { DIMENSION_AXES } from "@/components/workspace/measurement-input"
import { kitForSetup } from "@/domain/fixtures/catalog"
import type { PlateSetup } from "@/domain/plate/plate"
import { STOCK_TURN_LIMIT } from "@/domain/plate/stock-turn"
import { measuredTradeSize } from "@/domain/stock/trade-size"
import { STOCK_MATERIALS, UNSPECIFIED_STOCK_NAME } from "@/domain/stock/stock"
import type { Stock } from "@/domain/stock/stock"
import { openDialog } from "@/features/shell/dialogs"
import { shownNumber } from "@/i18n/renderer"
import { stockLabel } from "../stock/stock-label"
import { StockSwatch } from "../stock/stock-swatch"
import { CutoutFields } from "../stock/cutout-fields"
import {
  selectCutout,
  useCutoutDrag,
  useCutoutSelection,
} from "../arrange/arrange-state"

/** The stock's size, each at most the machine's work area along its axis. */
const DIMENSIONS = [
  { key: "width", labelKey: "stock.width", axis: 0 },
  { key: "depth", labelKey: "stock.depth", axis: 1 },
  { key: "height", labelKey: "stock.height", axis: 2 },
] as const

/** A colour as the colour picker takes it: #rrggbb, a three-digit colour spelt out. */
const fullHex = (color: string) =>
  /^#[\da-f]{3}$/i.test(color)
    ? `#${[...color.slice(1)].map((digit) => digit + digit).join("")}`
    : color

/**
 * The stock's material and colour, from its swatch: its block stays as it is. A stock still
 * called for its unknown material takes the material's name.
 */
function StockMaterial({
  stock,
  disabled,
  onChange,
}: {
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
    <Popover>
      <PopoverTrigger
        disabled={disabled}
        render={
          <button
            type="button"
            className="flex shrink-0 rounded-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:opacity-50"
            aria-label={t("stock.materialColour")}
            title={t("stock.materialColour")}
          />
        }
      >
        <StockSwatch color={stock.color} />
      </PopoverTrigger>
      <PopoverContent align="start" className="w-64">
        <FieldGroup className="gap-4">
          <Field>
            <FieldLabel htmlFor="stock-swatch-material">
              {t("stock.material")}
            </FieldLabel>
            <OptionSelect
              id="stock-swatch-material"
              aria-label={t("stock.materialField")}
              options={options}
              value={stock.material}
              onValueChange={(material) =>
                onChange({
                  ...stock,
                  material,
                  name:
                    stock.name === UNSPECIFIED_STOCK_NAME
                      ? material
                      : stock.name,
                })
              }
              className="w-full"
            />
          </Field>
          <ColorField
            id="stock-swatch-color"
            label={t("stock.colour")}
            value={fullHex(stock.color)}
            onChange={(color) => onChange({ ...stock, color })}
          />
        </FieldGroup>
      </PopoverContent>
    </Popover>
  )
}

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

/** The plate's stock: which material block, and its size. */
export function StockFields({
  plateId,
  setup,
  disabled,
  onChange,
}: {
  plateId: string
  setup: PlateSetup
  disabled?: boolean
  onChange: (patch: Partial<PlateSetup>) => void
}) {
  const { t } = useTranslation("prepare")
  const stock = setup.stock
  const cutout = useCutoutSelection()
  const dragged = useCutoutDrag()
  const selectedIndex = cutout?.plateId === plateId ? cutout.index : null
  const { workArea } = kitForSetup(setup)
  return (
    <FieldSet aria-label={t("inspector.tabStock")}>
      <FieldLegend className="w-full">
        <div className="flex items-center gap-3">
          {stock ? (
            <StockMaterial
              stock={stock}
              disabled={disabled}
              onChange={(next) =>
                onChange({ stock: next, stockSource: "assigned" })
              }
            />
          ) : (
            <StockSwatch />
          )}
          <span className="min-w-0 flex-1 truncate">
            {stock ? stockLabel(t, stock) : t("stock.none")}
          </span>
          <Button
            variant="ghost"
            size="icon"
            aria-label={t("stock.choose")}
            title={t("stock.choose")}
            disabled={disabled}
            onClick={() => openDialog({ kind: "stock", plateId })}
          >
            <Pencil />
          </Button>
          {stock && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={t("stock.remove")}
              title={t("stock.remove")}
              disabled={disabled}
              onClick={() =>
                onChange({ stock: null, stockSource: "unspecified" })
              }
            >
              <Trash2 />
            </Button>
          )}
        </div>
      </FieldLegend>
      {stock && (
        <FieldGroup>
          {DIMENSIONS.map(({ key, labelKey, axis }) => (
            <Field key={key} orientation="horizontal">
              <FieldLabel htmlFor={`stock-${key}`} className="w-20 shrink-0">
                {t(labelKey)}
              </FieldLabel>
              <BoundedMeasurementInput
                id={`stock-${key}`}
                axis={DIMENSION_AXES[key]}
                unit="mm"
                label={t("stock.dimensionAria", { dimension: t(labelKey) })}
                min={0.01}
                max={workArea[axis]}
                disabled={disabled}
                value={stock[key]}
                onCommit={(value) =>
                  onChange({
                    stock: { ...stock, [key]: value },
                    stockSource: "assigned",
                  })
                }
              />
              {key !== "height" && (
                <TradeSize
                  dimension={t(labelKey)}
                  value={stock[key]}
                  disabled={disabled}
                  onChoose={(value) =>
                    onChange({
                      stock: { ...stock, [key]: value },
                      stockSource: "assigned",
                    })
                  }
                />
              )}
            </Field>
          ))}
          <Field orientation="horizontal">
            <FieldLabel htmlFor="stock-turn" className="w-20 shrink-0">
              {t("stock.turn")}
            </FieldLabel>
            <BoundedMeasurementInput
              id="stock-turn"
              axis="Z"
              unit="°"
              label={t("stock.dimensionAria", { dimension: t("stock.turn") })}
              min={-STOCK_TURN_LIMIT}
              max={STOCK_TURN_LIMIT}
              disabled={disabled}
              value={setup.stockTurn ?? 0}
              onCommit={(value) => onChange({ stockTurn: value || undefined })}
            />
          </Field>
          <CutoutFields
            key={stock.id}
            stock={stock}
            disabled={disabled}
            selectedIndex={selectedIndex}
            dragged={dragged?.plateId === plateId ? dragged.cut : null}
            onSelect={(index) =>
              selectCutout(index === null ? null : { plateId, index })
            }
            onChange={(next) =>
              onChange({ stock: next, stockSource: "assigned" })
            }
          />
        </FieldGroup>
      )}
    </FieldSet>
  )
}
