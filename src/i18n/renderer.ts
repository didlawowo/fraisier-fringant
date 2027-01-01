import { initReactI18next } from "react-i18next"
import { createI18n } from "./core"
import {
  LANGUAGE_STORAGE_KEY,
  isLanguagePreference,
  resolveLanguage,
} from "./languages"
import type { LanguagePreference } from "./languages"
import { createShownText } from "./shown-text"

/** The saved language preference, or System when nothing was saved. */
export function readLanguagePreference(): LanguagePreference {
  try {
    const value = localStorage.getItem(LANGUAGE_STORAGE_KEY)
    if (isLanguagePreference(value)) return value
  } catch {
    // System language remains available when storage is unavailable.
  }
  return "system"
}

/** The language this page shows now: the saved preference, resolved against the computer's. */
export const rendererLanguage = () =>
  resolveLanguage(readLanguagePreference(), navigator.language)

/** The page's translations; components read them through react-i18next. */
export const i18n = createI18n(rendererLanguage(), [initReactI18next])

/**
 * A message or a name the domain, the machine or the main process gave in English, in the
 * language the page shows. Use it only where the text is shown: never save its result.
 */
export const shownText = createShownText(i18n)

/**
 * A number as the page's language writes it ("12,5" in French), to at most `digits` decimals. Use
 * it only where the number is shown: fields, NC and saved data keep the decimal point.
 */
export const shownNumber = (value: number, digits = 3) =>
  // Adding 0 to the rounded value writes a tiny negative as "0", not "-0".
  (Number(value.toFixed(digits)) + 0).toLocaleString(i18n.language, {
    useGrouping: false,
    maximumFractionDigits: digits,
  })

/**
 * `shownText` for what the machine itself may have written: a line the app does not know is
 * said to be the machine's own, with its exact words after.
 */
export function machineText(text: string): string {
  const shown = shownText(text)
  if (i18n.language === "en" || shown !== text) return shown
  return i18n.t("common:machineMessage", { text })
}

/** The sign between a number's whole part and its decimals in the page's language. */
const decimalSign = () => (1.5).toLocaleString(i18n.language).charAt(1)

/** A number's text as a field shows it: with the decimal sign of the page's language. */
export const shownDecimals = (text: string) => text.replace(".", decimalSign())

/**
 * What was typed in a field, as `Number` reads it: a comma and a point are both decimal signs. Where
 * the point is the language's own, "1,234" may be a thousand and more: left as it is, it is no number.
 */
export const typedDecimals = (text: string) =>
  decimalSign() === "." && /,\d{3}\s*$/.test(text)
    ? text
    : text.replace(",", ".")
