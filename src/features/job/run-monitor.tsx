import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { useJobTracking } from "@/app/job/tracking-store"
import { blocking } from "@/domain/diagnostics"
import { shownText } from "@/i18n/renderer"
import { formatDuration } from "./format"
import type { ActiveJobView, JobSubject } from "./job-view"
import { runStages } from "./run-stages"
import { timingOf, useJobLeft } from "./use-job-follow"
import type { JobEta } from "./use-job-timeline"

export function RunEstimate({
  subject,
  eta,
}: {
  subject: JobSubject | null
  eta: JobEta | null
}) {
  const { t, i18n } = useTranslation("job")
  const [now, setNow] = useState(Date.now)
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])
  const reliable =
    subject &&
    !blocking(subject.compiled.diagnostics).length &&
    eta &&
    !eta.remaining &&
    Number.isFinite(eta.seconds) &&
    eta.seconds > 0
  let text = t("monitor.unknown")
  if (reliable) {
    const end = new Date(now + eta.seconds * 1000)
    const time = end.toLocaleTimeString(i18n.language, {
      hour: "2-digit",
      minute: "2-digit",
    })
    text = t("monitor.estimate", {
      duration: formatDuration(eta.seconds),
      time,
    })
  }
  return <p className="px-3 py-2 font-numeric text-sm">{text}</p>
}

/** Read machine progress independently of the preview cursor, even when scrubbing. */
export function RunMonitor({ view }: { view: ActiveJobView }) {
  const { t } = useTranslation("job")
  const tracking = useJobTracking()
  const timing = timingOf(view, tracking)
  const left = useJobLeft(view, timing?.remaining ?? null)
  const stage = runStages(view, view.session).operations?.find(
    (op) => op.status === "active" || op.status === "waiting"
  )
  const leftText = () => {
    if (left.seconds === null) return t("monitor.unknown")
    const time = formatDuration(left.seconds)
    return left.paused
      ? t("monitor.pausedLeft", { time })
      : t("eta.left", { time })
  }
  return (
    <div className="flex flex-wrap gap-x-3 px-3 py-2 font-numeric text-sm">
      {stage && (
        <strong className="truncate">{shownText(stage.operation.name)}</strong>
      )}
      {timing && (
        <span>
          {t("monitor.elapsed", { time: formatDuration(timing.elapsed) })}
        </span>
      )}
      <span>{leftText()}</span>
    </div>
  )
}
