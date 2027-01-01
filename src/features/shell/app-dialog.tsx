import type { ReactNode } from "react"
import { cn } from "cn"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ScrollArea } from "@/components/ui/scroll-area"

const WIDTHS = {
  default: "max-h-[85vh] sm:max-w-xl",
  wide: "max-h-[85vh] sm:max-w-3xl",
  /** As much of the window as there is: a photo beside what is read on it. */
  photo: "h-[92vh] max-h-[92vh] sm:max-w-[min(80rem,calc(100%-2rem))]",
} as const

/**
 * A workspace dialog: a title, a scrolling body and optional footer actions. A toolbar, such as
 * a search field, stays above the body as it scrolls.
 */
export function AppDialog({
  title,
  description,
  width = "default",
  onClose,
  toolbar,
  footer,
  children,
}: {
  title: string
  description?: ReactNode
  width?: keyof typeof WIDTHS
  onClose: () => void
  toolbar?: ReactNode
  footer?: ReactNode
  children: ReactNode
}) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose()
      }}
    >
      <DialogContent className={cn("flex flex-col", WIDTHS[width])}>
        <DialogHeader className="shrink-0 pr-6">
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {toolbar && <div className="shrink-0 pr-3">{toolbar}</div>}
        <ScrollArea
          className="flex min-h-0 min-w-0 flex-1 flex-col"
          viewportClassName="h-auto min-h-0 overflow-x-hidden"
        >
          {/* The padding leaves room for rings at the edges, such as cards', which the viewport clips. */}
          <div className="min-w-0 p-px pr-3">{children}</div>
        </ScrollArea>
        {footer && <DialogFooter className="shrink-0">{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  )
}
