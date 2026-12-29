import { JobPage } from "@/features/job/job-page"

/** The bed measure, with its own launch and without the selected plate's Cut program. */
export function MeasurePage() {
  return (
    <JobPage
      mode="measure"
      requestedLine={null}
      onRequestedLineShown={() => {}}
    />
  )
}
