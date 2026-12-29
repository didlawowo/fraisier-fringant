import { cn } from "cn"
import { Loader2Icon } from "lucide-react"
import { shownText } from "@/i18n/renderer"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <Loader2Icon
      data-slot="spinner"
      role="status"
      aria-label={shownText("Loading")}
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }
