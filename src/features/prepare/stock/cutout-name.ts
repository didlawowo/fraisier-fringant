import type { TFunction } from "i18next"

/** What a stock's cutout is called, by its place among them: Cutout A, B, C… */
export const cutoutName = (t: TFunction<"prepare">, index: number) =>
  t("stock.cutoutName", { letter: String.fromCharCode(65 + index) })
