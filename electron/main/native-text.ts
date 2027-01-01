import type { i18n as I18nInstance, TFunction } from "i18next"
import { createI18n } from "../../src/i18n/core"
import type { AppLanguage } from "../../src/i18n/languages"
import { createShownText } from "../../src/i18n/shown-text"
import { alertName } from "../../src/platform/contract/supervision"

const english = createI18n("en")
let translate: TFunction<"native"> = english.getFixedT("en", "native")
let translateShell: TFunction<"shell"> = english.getFixedT("en", "shell")
let shown = createShownText(english)

/** Gives the main process's own windows the language the app shows. */
export function setNativeLanguage(i18n: I18nInstance, language: AppLanguage) {
  void i18n.changeLanguage(language)
  translate = i18n.getFixedT(language, "native")
  translateShell = i18n.getFixedT(language, "shell")
  shown = createShownText(i18n)
}

/** The text of a window the main process opens, in the language the app shows now. */
export const nativeText = ((key: never, options: never) =>
  translate(key, options)) as unknown as TFunction<"native">

/** A supervision alert's name, as the window shows it. */
export const alertTitle = (kind: string) =>
  translateShell(`supervision.alert.${alertName(kind)}`)

/** An error's message, written in English, for a window the main process opens. */
export const nativeMessage = (error: unknown) =>
  shown(error instanceof Error ? error.message : String(error))
