import type { i18n as I18nInstance } from "i18next"
import { enResources } from "./resources/en"

/**
 * The domain, the machine code and the main process write their messages and the names they
 * give in English, which projects, logs and G-code keep. This finds such a text in the
 * `messages` and `gcode` resources and gives it in the language the app shows; a text it does
 * not know, such as a name the user chose, stays as it is.
 */

type Entry = {
  key: string
  namespace: "messages" | "gcode"
}

type Template = Entry & {
  pattern: RegExp
  /** The longest literal part, checked first since it rules most templates out. */
  literal: string
  weight: number
  params: string[]
}

const PLACEHOLDER = /\{\{([pnk]\d+)\}\}/g

const FILE_NAME = /\.[a-z]\w{1,5}$/i

const SENTENCE_BREAK = /[.!?] [A-Z]/

const escapeRegExp = (text: string) =>
  text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

const capitalized = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1)

/** `n` parameters start with a number, maybe after a sign or a letter such as `Ø` or `R`. */
function parameterPattern(param: string) {
  return param.startsWith("n") ? "([ØRMPV#]?[\\d.,–-]*\\d.*?)" : "(.+?)"
}

function templateOf(entry: Entry, text: string): Template {
  const params = [...text.matchAll(PLACEHOLDER)].map((match) => match[1])
  const literals = text.split(/\{\{[pnk]\d+\}\}/)
  const pattern = literals
    .map(escapeRegExp)
    .reduce(
      (built, literal, index) =>
        built + parameterPattern(params[index - 1]) + literal
    )
  return {
    ...entry,
    params,
    pattern: new RegExp(`^${pattern}$`, "s"),
    literal: literals.reduce((a, b) => (b.length > a.length ? b : a)),
    weight: literals.join("").length,
  }
}

function buildIndex() {
  const exact = new Map<string, Entry>()
  const templates: Template[] = []
  for (const namespace of ["messages", "gcode"] as const)
    for (const [key, text] of Object.entries(enResources[namespace])) {
      const entry = { key, namespace }
      if (text.search(PLACEHOLDER) >= 0) templates.push(templateOf(entry, text))
      else if (!exact.has(text)) exact.set(text, entry)
    }
  templates.sort((a, b) => b.weight - a.weight)
  return { exact, templates }
}

/**
 * Whether a parameter without a translation still belongs in the template: a `k` one only as
 * a code (`T1`, `X`), and none as several sentences in a template of few words.
 */
function fitsAsIs(value: string, param: string, { weight }: Template) {
  if (param.startsWith("k")) return /^(\S*\d\S*( mm)?|[A-Z])$/.test(value)
  return weight >= 12 || !/[.!?] /.test(value)
}

let index: ReturnType<typeof buildIndex> | null = null

const CACHE_LIMIT = 4000

/** Gives the texts the code writes in English in the language `instance` shows. */
export function createShownText(instance: I18nInstance) {
  const caches = new Map<string, Map<string, string>>()

  function translated(language: string, { key, namespace }: Entry): string {
    return instance.getResource(language, namespace, key) as string
  }

  /**
   * The translation of a whole message, or null when none fits. A parameter takes several
   * sentences only when `loose`: a template that ends a sentence would otherwise swallow the
   * ones after it, such as the warning after a command the machine did not acknowledge.
   */
  function whole(text: string, language: string, loose = false): string | null {
    index ??= buildIndex()
    const known = index.exact.get(text)
    if (known) return translated(language, known)
    const lower = text.charAt(0).toLowerCase() + text.slice(1)
    const uncapitalized = lower === text ? undefined : index.exact.get(lower)
    if (uncapitalized) return capitalized(translated(language, uncapitalized))
    // A file keeps its name: "Plate 2.stl" is not a numbered plate, while "Saved Plate 2.stl."
    // is a sentence about one.
    const fileName = FILE_NAME.test(text)
    for (const template of index.templates) {
      if (fileName && template.weight < 12) continue
      if (!text.includes(template.literal)) continue
      const match = template.pattern.exec(text)
      if (!match) continue
      const values = new Map<string, string>()
      let fits = true
      for (const [position, param] of template.params.entries()) {
        const value = match[position + 1]
        if (!loose && SENTENCE_BREAK.test(value)) fits = false
        if (!fits) break
        const shown = message(value, language)
        if (shown === null && !fitsAsIs(value, param, template)) fits = false
        values.set(param, shown ?? value)
      }
      if (!fits) continue
      return translated(language, template).replace(
        PLACEHOLDER,
        (_, param: string) => values.get(param) ?? ""
      )
    }
    return null
  }

  /** Whole, or else by line, by the parts dots separate, or by its longest run of sentences. */
  function message(text: string, language: string): string | null {
    const cache = caches.get(language) ?? new Map<string, string>()
    caches.set(language, cache)
    const cached = cache.get(text)
    if (cached !== undefined) return cached === text ? null : cached
    const shown =
      whole(text, language) ??
      parts(text, /(\n+)/, language) ??
      parts(text, /( · )/, language) ??
      sentences(text, language) ??
      whole(text, language, true)
    if (cache.size >= CACHE_LIMIT) cache.clear()
    cache.set(text, shown ?? text)
    return shown
  }

  function parts(text: string, separator: RegExp, language: string) {
    const pieces = text.split(separator)
    if (pieces.length < 2) return null
    // Every other piece is the separator itself.
    const shown = pieces.map((piece, at) =>
      at % 2 === 0 && piece.trim() ? message(piece, language) : null
    )
    if (shown.every((piece) => piece === null)) return null
    return shown.map((piece, at) => piece ?? pieces[at]).join("")
  }

  function sentences(text: string, language: string): string | null {
    const breaks = [...text.matchAll(/[.!?;:](?= )/g)].map(
      (match) => match.index + 1
    )
    for (const at of breaks.reverse()) {
      const start = whole(text.slice(0, at), language)
      const rest = text.slice(at + 1)
      if (start !== null) return `${start} ${message(rest, language) ?? rest}`
      const end = whole(rest, language)
      if (end !== null) {
        const before = text.slice(0, at)
        return `${message(before, language) ?? before} ${end}`
      }
    }
    return null
  }

  return (text: string): string => {
    const language = instance.language
    if (language === "en" || !text) return text
    const trimmed = text.trim()
    const shown = message(trimmed, language)
    return shown === null ? text : text.replace(trimmed, () => shown)
  }
}
