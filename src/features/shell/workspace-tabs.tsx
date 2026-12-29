import { useTranslation } from "react-i18next"
import { useLocation, useNavigate } from "@tanstack/react-router"
import { Cpu, Layers3, Play, Ruler, TabletSmartphone } from "lucide-react"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { isJobActive } from "@/machine/contract"
import { useMeasure } from "@/features/measure/measure-store"
import { useMachineSnapshot } from "@/platform/machine"

const SECTIONS = ["prepare", "measure", "job", "device", "panel"] as const
type Section = (typeof SECTIONS)[number]

const isSection = (value: unknown): value is Section =>
  SECTIONS.some((section) => section === value)

/**
 * The workspace sections as tabs over routes: the URL is the source of truth. A red dot beside
 * the tab that is running shows where to follow it.
 */
export function WorkspaceTabs() {
  const { t } = useTranslation("shell")
  const section = useLocation({
    select: (location) => location.pathname.split("/")[1],
  })
  const navigate = useNavigate()
  const running = isJobActive(useMachineSnapshot().job)
  const measuring = useMeasure()?.status === "running"
  let runningSection: "measure" | "job" | null = null
  if (measuring) runningSection = "measure"
  else if (running) runningSection = "job"
  return (
    <Tabs
      value={isSection(section) ? section : "prepare"}
      onValueChange={(value) => {
        if (isSection(value)) void navigate({ to: `/${value}` })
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
        <TabsTrigger value="device" className="px-4">
          <Cpu />
          {t("tabs.device")}
        </TabsTrigger>
        <TabsTrigger value="panel" className="px-4">
          <TabletSmartphone />
          {t("tabs.panel")}
        </TabsTrigger>
      </TabsList>
    </Tabs>
  )
}
