import { useNavigate } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { useWorkspace } from "@/app/workspace/workspace-context"
import { Button } from "@/components/ui/button"
import { openMeasure, placementKey } from "@/features/measure/measure-store"
import { recordOf } from "@/formats/project/measure-record"
import { AppDialog } from "@/features/shell/app-dialog"
import { closeDialog } from "@/features/shell/dialogs"
import { i18n } from "@/i18n/renderer"

/**
 * An opened project whose bed was measured: whether to check that nothing moved since. Each
 * choice only leads to the Measure tab or closes this; the launch stays there.
 */
export function MeasuredProjectDialog() {
  const { t } = useTranslation("shell")
  const { t: tMeasure } = useTranslation("measure")
  const navigate = useNavigate()
  const record = useWorkspace((state) => recordOf(state.project.profile))
  const plates = useWorkspace((state) => state.plates)
  if (!record) return null
  const { at, key, interrupted } = record.checkpoint
  const changed = key !== placementKey(plates)
  const showMeasure = () => {
    closeDialog()
    void navigate({ to: "/measure" })
  }
  const date = new Date(at).toLocaleString(i18n.language, {
    dateStyle: "long",
    timeStyle: "short",
  })
  return (
    <AppDialog
      title={t("project.measured.title")}
      description={
        changed
          ? tMeasure("reopen.changed")
          : t("project.measured.description", { date })
      }
      onClose={closeDialog}
    >
      <div className="flex flex-col gap-2">
        {!changed && (
          <Button autoFocus onClick={showMeasure}>
            {t(
              interrupted ? "project.measured.resume" : "project.measured.check"
            )}
          </Button>
        )}
        <Button variant="outline" onClick={closeDialog}>
          {tMeasure("reopen.skip")}
        </Button>
        <Button
          variant="outline"
          onClick={() => {
            openMeasure()
            showMeasure()
          }}
        >
          {t("project.measured.restart")}
        </Button>
      </div>
    </AppDialog>
  )
}
