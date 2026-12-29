import type { TFunction } from "i18next"
import { UNSPECIFIED_STOCK_NAME } from "@/domain/stock/stock"
import type { Stock } from "@/domain/stock/stock"
import { shownText } from "@/i18n/renderer"

/**
 * What a plate's stock is shown as. A stock whose material nobody gave (from a photo or a program)
 * says it is still to give: its plate's name, such as "Brass", is free text the app never reads as
 * a material, since cutting speeds depend on it.
 */
export const stockLabel = (t: TFunction<"prepare">, stock: Stock) =>
  stock.name === UNSPECIFIED_STOCK_NAME
    ? t("stock.toSpecify")
    : shownText(stock.name)
