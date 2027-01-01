import { useTranslation } from "react-i18next"
import { Eye, EyeOff, TriangleAlert } from "lucide-react"
import {
  Alert,
  AlertAction,
  AlertDescription,
  AlertTitle,
} from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { openDialog } from "@/features/shell/dialogs"
import type {
  SupervisionAlert,
  SupervisionSnapshot,
} from "@/platform/contract/supervision"
import { useAcknowledgeAlert, useSupervision } from "@/platform/supervision"

const NAMED_ALERTS = [
  "part-moved",
  "camera-silent",
  "machine-frozen",
  "tool-lost",
] as const

const alertName = (kind: string) =>
  NAMED_ALERTS.find((name) => name === kind) ?? "other"

/** Why the job under way is not watched; null while it is, or without a job. */
function gapOf({ link, monitoring }: SupervisionSnapshot) {
  if (link === "lost" || link === "refused") return link
  if (link !== "watched") return null
  return monitoring === "blind" || monitoring === "off" ? monitoring : null
}

/** In the workspace header while a job is watched, or about to be. */
export function SupervisionBadge() {
  const { t } = useTranslation("shell")
  const supervision = useSupervision()
  if (!supervision || supervision.link === "idle" || gapOf(supervision))
    return null
  const waiting =
    supervision.link === "waiting" ||
    supervision.monitoring === "waiting-reference"
  return (
    <Badge variant="outline">
      <Eye data-icon="inline-start" />
      {t(waiting ? "supervision.waiting" : "supervision.watching")}
    </Badge>
  )
}

function AlertNotice({ alert }: { alert: SupervisionAlert }) {
  const { t, i18n } = useTranslation("shell")
  const acknowledge = useAcknowledgeAlert()
  const time = new Intl.DateTimeFormat(i18n.language, {
    timeStyle: "medium",
  }).format(new Date(alert.at))
  return (
    <Alert variant="destructive">
      <TriangleAlert />
      <AlertTitle>{t(`supervision.alert.${alertName(alert.kind)}`)}</AlertTitle>
      <AlertDescription>
        {t("supervision.alertFrom", { job: alert.jobName, time })}
        {". "}
        {alert.message && `${alert.message} `}
        {t("supervision.look")}
      </AlertDescription>
      <AlertAction>
        <Button
          size="sm"
          variant="outline"
          disabled={acknowledge.isPending}
          onClick={() => acknowledge.mutate(alert.id)}
        >
          {t("supervision.acknowledge")}
        </Button>
      </AlertAction>
    </Alert>
  )
}

/** On every tab: each alert until the user has seen it, and a job that nobody watches. */
export function SupervisionNotices() {
  const { t } = useTranslation("shell")
  const supervision = useSupervision()
  if (!supervision) return null
  const gap = gapOf(supervision)
  if (!gap && !supervision.alerts.length) return null
  return (
    <div className="flex max-h-48 shrink-0 flex-col gap-2 overflow-y-auto border-t p-2">
      {supervision.alerts.map((alert) => (
        <AlertNotice key={alert.id} alert={alert} />
      ))}
      {gap && (
        <Alert variant="warning">
          <EyeOff />
          <AlertTitle>{t(`supervision.${gap}`)}</AlertTitle>
          <AlertDescription>{t(`supervision.${gap}Detail`)}</AlertDescription>
          <AlertAction>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                openDialog({ kind: "settings", section: "supervision" })
              }
            >
              {t("supervision.settings")}
            </Button>
          </AlertAction>
        </Alert>
      )}
    </div>
  )
}
