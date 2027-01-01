import type { TFunction } from "i18next"
import { letterOf } from "@/features/bed-photo/annotated-photo"

/** What a stock's cutout is called, by its place among them: Cutout A, B … Z, then AA. */
export const cutoutName = (t: TFunction<"prepare">, index: number) =>
  t("stock.cutoutName", { letter: letterOf(index) })
