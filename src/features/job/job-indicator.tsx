import { Link, useMatchRoute } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { useMeasure } from "@/features/measure/measure-store"
import { JobStatusBadge } from "./job-status-badge"
import { useJobView } from "./use-job-view"

/** The active program's phase in the workspace header, linking to the tab that runs it. */
export function JobIndicator() {
  const { t } = useTranslation("job")
  const { t: mt } = useTranslation("measure")
  const view = useJobView()
  const measure = useMeasure()
  const onJobTab = useMatchRoute()({ to: "/job" })
  const onMeasureTab = useMatchRoute()({ to: "/measure" })
  const measuring = measure?.status === "running"

  if (measuring) {
    if (onMeasureTab) return null
    if (
      view.kind !== "idle" &&
      view.kind !== "ended" &&
      view.session?.measure === measure.id
    )
      return (
        <JobStatusBadge
          view={view}
          render={<Link to="/measure" title={mt("indicator.openTab")} />}
        />
      )
    return (
      <Link
        to="/measure"
        title={mt("indicator.openTab")}
        className="inline-flex items-center gap-2 text-sm"
      >
        <span
          aria-hidden="true"
          className="size-2 rounded-full bg-destructive"
        />
        {mt("indicator.running")}
      </Link>
    )
  }

  if (view.kind === "idle" || onJobTab) return null
  return (
    <JobStatusBadge
      view={view}
      render={<Link to="/job" title={t("indicator.openTab")} />}
    />
  )
}
