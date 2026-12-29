import { useTranslation } from "react-i18next"
import { useLocation, useNavigate } from "@tanstack/react-router"
import {
  ChevronDown,
  Cpu,
  FileCode,
  Layers3,
  Play,
  Ruler,
  Settings2,
  TabletSmartphone,
} from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { followedTab, isUnderWay } from "@/features/job/job-phase"
import { useJobView } from "@/features/job/use-job-view"
import { useStoredFlag } from "@/features/job/use-stored-flag"
import { useMeasure } from "@/features/measure/measure-store"
import {
  machineStateForHeader,
  machineStateText,
} from "@/features/device/machine-controls"
import { isSimulator } from "@/machine/contract"
import { useMachineSnapshot } from "@/platform/machine"

const SECTIONS = ["prepare", "measure", "job", "device", "panel"] as const
type Section = (typeof SECTIONS)[number]

const isSection = (value: unknown): value is Section =>
  SECTIONS.some((section) => section === value)

/**
 * The three work phases as tabs over routes. Machine and Panel stay on their own routes in the
 * machine menu; the advanced menu keeps the program panel's choice across launches.
 */
export function WorkspaceTabs() {
  const { t } = useTranslation("shell")
  const { t: deviceT } = useTranslation("device")
  const section = useLocation({
    select: (location) => location.pathname.split("/")[1],
  })
  const navigate = useNavigate()
  const view = useJobView()
  const measure = useMeasure()
  const snapshot = useMachineSnapshot()
  const [programOpen, setProgramOpen] = useStoredFlag(
    "openspindle:job-program-open"
  )
  const runningSection = isUnderWay(view, measure)
    ? followedTab(view, measure)
    : null
  const device = snapshot.connection.device
  const simulated = device !== null && isSimulator(device)
  const state = machineStateForHeader(snapshot, Date.now())
  const stateText = machineStateText(state, deviceT)

  return (
    <div className="flex min-w-0 items-center gap-1">
      <Tabs
        value={isSection(section) ? section : "prepare"}
        onValueChange={(value) => {
          if (isSection(value) && value !== "device" && value !== "panel")
            void navigate({ to: `/${value}` })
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
      <div className="flex shrink-0 items-center gap-1">
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 px-2"
                title={t("machineMenu")}
                aria-label={`${t("tabs.device")}: ${stateText}`}
              >
                <Cpu />
                <span>{stateText}</span>
                {simulated && (
                  <Badge variant="secondary">
                    {deviceT("simulator.title")}
                  </Badge>
                )}
                <ChevronDown />
              </Button>
            }
          />
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuLabel>
                {device?.name ?? t("tabs.device")}
              </DropdownMenuLabel>
              <DropdownMenuItem
                onClick={() => void navigate({ to: "/device" })}
              >
                <Cpu />
                {t("tabs.device")}
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => void navigate({ to: "/panel" })}>
                <TabletSmartphone />
                {t("tabs.panel")}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <Button variant="ghost" size="sm" className="gap-2 px-2">
                <Settings2 />
                {t("advanced")}
              </Button>
            }
          />
          <DropdownMenuContent align="end">
            <DropdownMenuCheckboxItem
              checked={programOpen}
              onCheckedChange={setProgramOpen}
            >
              <FileCode />
              {t("program")}
            </DropdownMenuCheckboxItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}
