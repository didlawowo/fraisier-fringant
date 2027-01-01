import { useRef } from "react"
import { useTranslation } from "react-i18next"
import { useNavigate } from "@tanstack/react-router"
import { ChevronDown, Cpu, Plug, TabletSmartphone } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  MACHINE_DRAWER_ID,
  openMachineDrawer,
} from "@/features/device/machine-drawer-state"
import { useMachineHeadline } from "@/features/device/use-machine-headline"
import { isSimulator } from "@/machine/contract"
import { useMachineSnapshot } from "@/platform/machine"
import {
  useMachinePower,
  useRefreshMachinePower,
} from "@/platform/machine-power"
import { MachinePowerItems } from "@/features/machine-power/machine-power-items"
import { openDialog } from "./dialogs"

/** The machine's state in words, opening the choice of the machine, its drawer and its panel. */
export function MachineMenu() {
  const { t } = useTranslation("shell")
  const navigate = useNavigate()
  const snapshot = useMachineSnapshot()
  const headline = useMachineHeadline()
  const { device } = snapshot.connection
  const power = useMachinePower()
  const refreshPower = useRefreshMachinePower()
  // Whether the menu is closing on its drawer, which then takes the focus.
  const drawerOpened = useRef(false)
  // There until the outlet is read on again, whatever dialog opens or closes meanwhile.
  const leftOff = power?.configuration ? power.leftOff : null
  return (
    <DropdownMenu
      onOpenChange={(open) => {
        if (open) drawerOpened.current = false
        if (open && power?.configuration) refreshPower.mutate()
      }}
    >
      <DropdownMenuTrigger
        render={
          <Button
            variant={
              headline === "alarm" || leftOff ? "destructive" : "outline"
            }
            size="sm"
          >
            <Cpu data-icon="inline-start" />
            {t(`machine.states.${headline}`)}
            {device && isSimulator(device) && (
              <Badge variant="secondary">{t("machine.simulation")}</Badge>
            )}
            {leftOff && (
              <Badge variant="destructive">
                {t(`power.leftOffBadge.${leftOff}`)}
              </Badge>
            )}
            <ChevronDown data-icon="inline-end" />
          </Button>
        }
      />
      <DropdownMenuContent
        align="end"
        className="w-auto"
        // The drawer takes the keys once opened, so that Escape closes it.
        finalFocus={() =>
          (drawerOpened.current &&
            document.getElementById(MACHINE_DRAWER_ID)) ||
          true
        }
      >
        <DropdownMenuGroup>
          {device && (
            <DropdownMenuLabel>
              {device.name} · {device.host}
            </DropdownMenuLabel>
          )}
          <DropdownMenuItem onClick={() => openDialog({ kind: "device" })}>
            <Plug />
            {t("machine.choose")}
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => {
              drawerOpened.current = true
              openMachineDrawer()
            }}
          >
            <Cpu />
            {t("tabs.device")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => void navigate({ to: "/panel" })}>
            <TabletSmartphone />
            {t("tabs.panel")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
        {power?.configuration && (
          <>
            <DropdownMenuSeparator />
            <MachinePowerItems
              power={power}
              onChoose={(action) =>
                openDialog({ kind: "machine-power", action })
              }
            />
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
