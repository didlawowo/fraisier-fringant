import { Children } from "react"
import type { ReactNode } from "react"
import { i18n, shownText } from "./renderer"

/** `shownText` for what a component shows: its texts in the page's language, the rest as is. */
export function shownNode<T extends ReactNode>(node: T): T | ReactNode {
  if (typeof node === "string") return shownText(node)
  if (!Array.isArray(node) || i18n.language === "en") return node
  return Children.map(node as ReactNode, (child) =>
    typeof child === "string" ? shownText(child) : child
  )
}
