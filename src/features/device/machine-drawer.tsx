import { useTranslation } from "react-i18next"
import { Cpu, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { DevicePage } from "./device-page"
import {
  MACHINE_DRAWER_ID,
  closeMachineDrawer,
  useMachineDrawerOpen,
} from "./machine-drawer-state"

/**
 * The machine, over the right of any page. It is no modal: the page under it stays in use, with
 * a job's Pause and Stop on its left.
 */
export function MachineDrawer() {
  const { t } = useTranslation("shell")
  if (!useMachineDrawerOpen()) return null
  return (
    <aside
      id={MACHINE_DRAWER_ID}
      tabIndex={-1}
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
