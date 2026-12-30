import { useTranslation } from "react-i18next"
import { Power, PowerOff, RotateCcw } from "lucide-react"
import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu"
import type {
  MachinePowerSnapshot,
  PowerAction,
} from "@/platform/contract/machine-power"

/** What the menu says of the outlet: what a command does now, or what the outlet reports. */
function useStateLabel({ step, state, leftOff }: MachinePowerSnapshot) {
  const { t } = useTranslation("shell")
  if (step) return t(`power.steps.${step}`)
  if (leftOff) return t(`power.leftOff.${leftOff}`)
  return t(`power.states.${state ?? "unknown"}`)
}

/**
 * The machine menu's commands of the outlet, there with or without a connection to the machine.
 * Each opens its question, which also says why the power may not be cut now.
 */
export function MachinePowerItems({
  power,
  onChoose,
}: {
  power: MachinePowerSnapshot
  onChoose: (action: PowerAction) => void
}) {
  const { t } = useTranslation("shell")
  const label = useStateLabel(power)
  const busy = power.step !== null
  // An outlet told to turn off may still report being on: turning it on stays possible.
  const surelyOn =
    power.state === "on" &&
    !power.leftOff &&
    power.outcome?.result !== "unconfirmed"
  return (
    <DropdownMenuGroup>
      <DropdownMenuLabel>{label}</DropdownMenuLabel>
      <DropdownMenuItem
        disabled={busy || surelyOn}
        onClick={() => onChoose("on")}
      >
        <Power />
        {t("power.on")}
      </DropdownMenuItem>
      <DropdownMenuItem
        disabled={busy || (power.state === "off" && !power.leftOff)}
        onClick={() => onChoose("off")}
      >
        <PowerOff />
        {t("power.off")}
      </DropdownMenuItem>
      <DropdownMenuItem
        disabled={busy || power.state === "off"}
        onClick={() => onChoose("restart")}
      >
        <RotateCcw />
        {t("power.restart")}
      </DropdownMenuItem>
    </DropdownMenuGroup>
  )
}
