import { Link, useMatchRoute } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import { Badge } from "@/components/ui/badge"
import { useMeasure } from "@/features/measure/measure-store"
import { followedTab } from "./job-phase"
import { JobStatusBadge } from "./job-status-badge"
import { useJobFollow } from "./use-job-follow"
import { useJobView } from "./use-job-view"

/** The job's phase in the workspace header, linking to the tab it is followed on; hidden there. */
export function JobIndicator() {
  const { t } = useTranslation("job")
  const { t: mt } = useTranslation("measure")
  const view = useJobView()
  const measure = useMeasure()
  const matches = useMatchRoute()
  useJobFollow()
  const tab = followedTab(view, measure)
  if (!tab || matches({ to: `/${tab}` })) return null
  const title =
    tab === "measure" ? mt("indicator.openTab") : t("indicator.openTab")
  const link = <Link to={`/${tab}`} title={title} />
  // Between two of a measure's programs, no job says that one is under way.
  if (
    view.kind === "idle" ||
    (view.kind === "ended" && measure?.status === "running")
  )
    return <Badge render={link}>{mt("indicator.running")}</Badge>
  return <JobStatusBadge view={view} render={link} />
}
