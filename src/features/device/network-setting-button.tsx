import { useTranslation } from "react-i18next"
import { Settings } from "lucide-react"
import { Button } from "@/components/ui/button"
import { LOCAL_NETWORK_SETTING } from "@/machine/contract"
import { useHost } from "@/platform/host-context"

/** Opens the computer's local network setting, beside an error that this setting may explain. */
export function NetworkSettingButton({ error }: { error: string }) {
  return error.includes(LOCAL_NETWORK_SETTING) ? <OpenSetting /> : null
}

function OpenSetting() {
  const { t } = useTranslation("device")
  const host = useHost()
  return (
    <Button
      variant="secondary"
      size="sm"
      className="mt-1 justify-self-start"
      onClick={() => void host.window.openNetworkSetting()}
    >
      <Settings data-icon="inline-start" />
      {t("reconnect.networkSetting")}
    </Button>
  )
}
