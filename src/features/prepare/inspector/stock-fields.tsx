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
import { BoundedMeasurementInput } from "@/components/workspace/coordinate-input"
import type { PlateSetup } from "@/domain/plate/plate"
import { STOCK_TURN_LIMIT } from "@/domain/plate/stock-turn"
import type { Stock } from "@/domain/stock/stock"
import { openDialog } from "@/features/shell/dialogs"
import { stockLabel } from "../stock/stock-label"
import {
  StockMaterialSelect,
  StockSizeFields,
} from "../stock/stock-size-fields"
import { StockSwatch } from "../stock/stock-swatch"
import { CutoutFields } from "../stock/cutout-fields"
import {
  selectCutout,
  useCutoutDrag,
  useCutoutSelection,
} from "../arrange/arrange-state"

/** A colour as the colour picker takes it: #rrggbb, a three-digit colour spelt out. */
const fullHex = (color: string) =>
  /^#[\da-f]{3}$/i.test(color)
    ? `#${[...color.slice(1)].map((digit) => digit + digit).join("")}`
    : color

/** The stock's material and colour, from its swatch: its block stays as it is. */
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
            <StockMaterialSelect
              id="stock-swatch-material"
              stock={stock}
              onChange={onChange}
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
          <StockSizeFields
            id="stock"
            setup={setup}
            stock={stock}
            disabled={disabled}
            onChange={(next) =>
              onChange({ stock: next, stockSource: "assigned" })
            }
          />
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
