import { useTranslation } from "react-i18next"
import { LoaderCircle, PlugZap } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  useConnectMachine,
  useLastDevice,
  useMachineSnapshot,
} from "@/platform/machine"
import { openMachineDrawer } from "./machine-drawer-state"

/**
 * Connects to the machine last used, when the user asks for it and only then; there while no
 * machine is connected. What keeps it from connecting shows in the machine drawer.
 */
export function ReconnectButton() {
  const { t } = useTranslation("device")
  const { connection, activity } = useMachineSnapshot()
  const last = useLastDevice()
  const connect = useConnectMachine()
  if (!last || connection.status !== "disconnected" || connection.restarting)
    return null
  const name = last.name ?? last.host
  return (
    <Button
      size="sm"
      title={t("reconnect.to", { name })}
      disabled={connect.isPending || activity !== null}
      onClick={() => connect.mutate(last, { onError: openMachineDrawer })}
    >
      {connect.isPending ? (
        <LoaderCircle data-icon="inline-start" className="animate-spin" />
      ) : (
        <PlugZap data-icon="inline-start" />
      )}
      {t("reconnect.action")}
    </Button>
  )
}
