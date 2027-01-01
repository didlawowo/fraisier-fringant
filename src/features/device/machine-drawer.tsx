import { useEffect } from "react"
import { useTranslation } from "react-i18next"
import { Cpu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DevicePage } from "./device-page"
import {
  MACHINE_DRAWER_ID,
  closeMachineDrawer,
  followMachineDrawerUse,
  useMachineDrawerOpen,
} from "./machine-drawer-state"

/**
 * The machine, over the right of any page. It is no modal: the page under it stays in use. Its
 * own Stop stays in sight, as it may cover the page's.
 */
export function MachineDrawer() {
  const { t } = useTranslation("shell")
  const open = useMachineDrawerOpen()
  useEffect(() => (open ? followMachineDrawerUse() : undefined), [open])
  if (!open) return null
  return (
    <aside
      id={MACHINE_DRAWER_ID}
      data-over-page
      tabIndex={-1}
      onKeyDown={(event) => {
        // A menu or a dialog opened from here closes alone: its keys only bubble through React.
        if (
          event.key === "Escape" &&
          !event.defaultPrevented &&
          event.currentTarget.contains(event.target as Node)
        )
          closeMachineDrawer()
      }}
      aria-label={t("tabs.device")}
      className="absolute inset-y-0 right-0 z-40 flex w-[32rem] max-w-[60%] flex-col border-l bg-background shadow-lg outline-none"
    >
      <header className="flex shrink-0 items-center justify-between gap-2 border-b py-2 ps-4 pe-2">
        <h2 className="flex items-center gap-2">
          <Cpu className="size-4" />
          {t("tabs.device")}
        </h2>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t("machine.closeDrawer")}
          onClick={closeMachineDrawer}
        >
          <X />
        </Button>
      </header>
      <DevicePage />
    </aside>
  )
}
