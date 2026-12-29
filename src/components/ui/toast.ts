import { toast as sonner } from "sonner"
import type { ExternalToast } from "sonner"
import { shownText } from "@/i18n/renderer"

type Show = (text: string, options?: ExternalToast) => string | number

/** Shows a toast through `show`, its messages in the page's language. */
const shown =
  (show: () => Show): Show =>
  (text, options) => {
    if (!options) return show()(shownText(text))
    const { description } = options
    if (typeof description !== "string") return show()(shownText(text), options)
    return show()(shownText(text), {
      ...options,
      description: shownText(description),
    })
  }

/** sonner's toasts, showing in the page's language the messages the code writes in English. */
export const toast = Object.assign(
  shown(() => sonner),
  {
    error: shown(() => sonner.error),
    info: shown(() => sonner.info),
    success: shown(() => sonner.success),
    warning: shown(() => sonner.warning),
    dismiss: (id?: string | number) => sonner.dismiss(id),
  }
)
