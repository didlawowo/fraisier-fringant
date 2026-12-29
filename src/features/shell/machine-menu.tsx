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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useMachineHeadline } from "@/features/device/use-machine-headline"
import { isSimulator } from "@/machine/contract"
import { useMachineSnapshot } from "@/platform/machine"
import { openDialog } from "./dialogs"

/** The machine's state in words, opening the choice of the machine and its two pages. */
export function MachineMenu() {
  const { t } = useTranslation("shell")
  const navigate = useNavigate()
  const snapshot = useMachineSnapshot()
  const headline = useMachineHeadline()
  const { device } = snapshot.connection
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant={headline === "alarm" ? "destructive" : "outline"}
            size="sm"
          >
            <Cpu data-icon="inline-start" />
            {t(`machine.states.${headline}`)}
            {device && isSimulator(device) && (
              <Badge variant="secondary">{t("machine.simulation")}</Badge>
            )}
            <ChevronDown data-icon="inline-end" />
          </Button>
        }
      />
      <DropdownMenuContent align="end" className="w-auto">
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
          <DropdownMenuItem onClick={() => void navigate({ to: "/device" })}>
            <Cpu />
            {t("tabs.device")}
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => void navigate({ to: "/panel" })}>
            <TabletSmartphone />
            {t("tabs.panel")}
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
