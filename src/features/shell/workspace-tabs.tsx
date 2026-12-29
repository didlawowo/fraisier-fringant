import { useTranslation } from "react-i18next"
import { useLocation, useNavigate } from "@tanstack/react-router"
import { FileCode, Layers3, Play, Ruler } from "lucide-react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Toggle } from "@/components/ui/toggle"
import { followedTab, isUnderWay } from "@/features/job/job-phase"
import { useJobView } from "@/features/job/use-job-view"
import { PROGRAM_OPEN, useStoredFlag } from "@/features/job/use-stored-flag"
import { useMeasure } from "@/features/measure/measure-store"

const PHASES = ["prepare", "measure", "job"] as const
/** The machine's own pages, opened from the machine menu: no phase is selected on them. */
const MACHINE_PAGES = ["device", "panel"]

const phaseOf = (value: unknown) => PHASES.find((phase) => phase === value)

const useSection = () =>
  useLocation({ select: (location) => location.pathname.split("/")[1] })

/** Shows the G-code and the console on the right of the two phases that run a program. */
export function ProgramToggle() {
  const { t } = useTranslation("shell")
  const section = useSection()
  const [open, setOpen] = useStoredFlag(PROGRAM_OPEN)
  if (section !== "measure" && section !== "job") return null
  return (
    <Toggle size="sm" pressed={open} onPressedChange={setOpen}>
      <FileCode data-icon="inline-start" />
      {t("program")}
    </Toggle>
  )
}

/** The three work phases, as tabs over routes. */
export function WorkspaceTabs() {
  const { t } = useTranslation("shell")
  const section = useSection()
  const navigate = useNavigate()
  const view = useJobView()
  const measure = useMeasure()
  const runningSection = isUnderWay(view, measure)
    ? followedTab(view, measure)
    : null
  return (
    <Tabs
      value={
        MACHINE_PAGES.includes(section) ? null : (phaseOf(section) ?? "prepare")
      }
      onValueChange={(value) => {
        const phase = phaseOf(value)
        if (phase) void navigate({ to: `/${phase}` })
      }}
    >
      <TabsList
        variant="line"
        className="h-12"
        aria-label={t("tabs.workspace")}
      >
        <TabsTrigger value="prepare" className="px-4">
          <Layers3 />
          {t("tabs.prepare")}
        </TabsTrigger>
        <TabsTrigger value="measure" className="px-4">
          <Ruler />
          {t("tabs.measure")}
          {runningSection === "measure" && (
            <>
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-destructive"
              />
              <span className="sr-only">{t("tabs.running")}</span>
            </>
          )}
        </TabsTrigger>
        <TabsTrigger value="job" className="px-4">
          <Play />
          {t("tabs.job")}
          {runningSection === "job" && (
            <>
              <span
                aria-hidden="true"
                className="size-2 rounded-full bg-destructive"
              />
              <span className="sr-only">{t("tabs.running")}</span>
            </>
          )}
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
