import type { i18n as I18nInstance, TFunction } from "i18next"
import { createI18n } from "../../src/i18n/core"
import type { AppLanguage } from "../../src/i18n/languages"
import { createShownText } from "../../src/i18n/shown-text"

const english = createI18n("en")
let translate: TFunction<"native"> = english.getFixedT("en", "native")
let shown = createShownText(english)

/** Gives the main process's own windows the language the app shows. */
export function setNativeLanguage(i18n: I18nInstance, language: AppLanguage) {
  void i18n.changeLanguage(language)
  translate = i18n.getFixedT(language, "native")
  shown = createShownText(i18n)
}

/** The text of a window the main process opens, in the language the app shows now. */
export const nativeText = ((key: never, options: never) =>
  translate(key, options)) as unknown as TFunction<"native">

/** An error's message, written in English, for a window the main process opens. */
export const nativeMessage = (error: unknown) =>
  shown(error instanceof Error ? error.message : String(error))
