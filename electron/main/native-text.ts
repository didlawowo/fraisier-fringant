import type { TFunction } from "i18next"
import { createI18n } from "../../src/i18n/core"

let translate: TFunction<"native"> = createI18n("en").getFixedT("en", "native")

/** Gives the main process's own windows the language the app shows. */
export function setNativeText(t: TFunction<"native">) {
  translate = t
}

/** The text of a window the main process opens, in the language the app shows now. */
export const nativeText = ((key: never, options: never) =>
  translate(key, options)) as unknown as TFunction<"native">
