import { useNavigate } from "@tanstack/react-router"
import { useTranslation } from "react-i18next"
import type { ReactNode } from "react"
import type { TFunction } from "i18next"
import {
  ChevronDown,
  History,
  Ruler,
  Camera,
  CircleStop,
  CircuitBoard,
  Crosshair,
  Ellipsis,
  ScanSearch,
  Settings2,
  TriangleAlert,
  ShieldCheck,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Separator } from "@/components/ui/separator"
import { Spinner } from "@/components/ui/spinner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { FilePicker } from "@/components/file-picker"
import { ToolbarButton } from "@/components/workspace/toolbar-button"
import {
  selectedPlate,
  useWorkspace,
  useWorkspaceStore,
} from "@/app/workspace/workspace-context"
import {
  useBedPiecesReason,
  useOfferBedPieces,
} from "@/features/bed-photo/bed-pieces-dialog"
import { useFindObstacles } from "@/features/bed-photo/use-find-obstacles"
import type { Shooting } from "@/features/bed-photo/bed-picture"
import { photoStage } from "@/features/bed-photo/photo-time"
import { usePhotographBed } from "@/features/bed-photo/use-photograph-bed"
import { checkPlateDesignRules } from "@/features/design-rules/design-rule-check"
import { openDialog } from "@/features/shell/dialogs"
import {
  useProbingDescription,
  useProbingReason,
} from "./add-operation/probing-picker"
import { ArrangeTools } from "./arrange/arrange-tools"

/** What photographing the bed is doing now: one of its photos, parking, or putting them together. */
function photoStep(shooting: Shooting, t: TFunction<"prepare">): string {
  const { done, total } = shooting
  switch (photoStage(shooting)) {
    case "photo":
      return t("toolbar.photoStep", { number: done + 1, total })
    case "parking":
      return t("bedPhoto.parking")
    case "assembling":
      return t("toolbar.photoAssembling")
  }
}

/** A tool of a toolbar menu: its name over what it does, or over why it is unavailable. */
function MenuTool({
  label,
  description,
  reason = null,
}: {
  label: string
  description: string
  reason?: string | null
}) {
  return (
    <span className="flex min-w-0 flex-col">
      <span>{label}</span>
      <span className="text-muted-foreground">{reason ?? description}</span>
    </span>
  )
}

/** A named menu of tools at the end of a toolbar's group. */
function ToolbarMenu({
  label,
  icon,
  named = false,
  children,
}: {
  label: string
  icon: ReactNode
  /** Whether the button shows its name; otherwise hovering it does. */
  named?: boolean
  children: ReactNode
}) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            variant="ghost"
            size={named ? "lg" : "icon-lg"}
            aria-label={label}
            title={named ? undefined : label}
          />
        }
      >
        {icon}
        {named && <span className="font-sans">{label}</span>}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/**
 * The tools over the viewer, on one line in the order the work goes: photographing the bed, with
 * what is read from a photo in its menu, probing and measuring, then moving and locking the
 * selection. The rest (PCB, the probe history, design rules, workspace settings) is under More.
 * Hovering a tool says what it does or why it is unavailable; in the menus it is written.
 */
export function PrepareToolbar({
  surveyOpen = false,
  onSurvey,
}: { surveyOpen?: boolean; onSurvey?: (open: boolean) => void } = {}) {
  const { t } = useTranslation("prepare")
  const probingDescription = useProbingDescription()
  const probingReason = useProbingReason()
  const { t: mt } = useTranslation("measure")
  const navigate = useNavigate()
  const workspace = useWorkspaceStore()
  const hasPlate = useWorkspace((state) => selectedPlate(state) !== null)
  const photo = usePhotographBed()
  useOfferBedPieces()
  const piecesReason = useBedPiecesReason()
  const obstacles = useFindObstacles()
  const rulesReason = hasPlate ? null : t("toolbar.noPlateToCheck")
  return (
    <Card
      size="sm"
      className="absolute top-3 left-1/2 z-10 w-max max-w-[calc(100%-1.5rem)] -translate-x-1/2 p-1"
    >
      <TooltipProvider>
        <div
          className="flex flex-wrap items-center gap-1"
          role="toolbar"
          aria-label={t("toolbar.ariaLabel")}
        >
          <div className="flex items-center">
            <ToolbarButton
              label={
                photo.progress
                  ? photoStep(photo.progress, t)
                  : t("toolbar.photographBed")
              }
              description={
                photo.shooting
                  ? t("toolbar.stopPhotographing")
                  : t("toolbar.photographBedDescription")
              }
              reason={photo.reason}
              onClick={photo.run}
            >
              {photo.shooting ? (
                <CircleStop data-icon="inline-start" />
              ) : (
                <Camera data-icon="inline-start" />
              )}
            </ToolbarButton>
            <FilePicker
              accept="image/*"
              aria-label={t("toolbar.obstacles")}
              onSelect={([file]) => obstacles.find(file)}
            >
              {(open) => (
                <ToolbarMenu
                  label={
                    obstacles.searching
                      ? t("bedObstacles.searching")
                      : t("toolbar.photoMenu")
                  }
                  icon={
                    obstacles.searching ? (
                      <Spinner data-icon="inline-start" />
                    ) : (
                      <ChevronDown />
                    )
                  }
                  named={obstacles.searching}
                >
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      disabled={piecesReason !== null}
                      onClick={() => openDialog({ kind: "bed-pieces" })}
                    >
                      <ScanSearch />
                      <MenuTool
                        label={t("toolbar.addPieces")}
                        description={t("toolbar.addPiecesDescription")}
                        reason={piecesReason}
                      />
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      disabled={obstacles.reason !== null}
                      onClick={open}
                    >
                      <TriangleAlert />
                      <MenuTool
                        label={
                          obstacles.searching
                            ? t("toolbar.findingObstacles")
                            : t("toolbar.obstacles")
                        }
                        description={t("toolbar.obstaclesDescription")}
                        reason={obstacles.reason}
                      />
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                </ToolbarMenu>
              )}
            </FilePicker>
          </div>
          <Separator orientation="vertical" />
          <ToolbarButton
            label={t("toolbar.probing")}
            description={probingDescription}
            reason={probingReason}
            onClick={() => openDialog({ kind: "probing" })}
          >
            <Crosshair data-icon="inline-start" />
          </ToolbarButton>
          <ToolbarButton
            label={mt("title")}
            description={mt("description")}
            reason={probingReason}
            onClick={() => void navigate({ to: "/measure" })}
          >
            <Ruler data-icon="inline-start" />
          </ToolbarButton>
          <Separator orientation="vertical" />
          <ArrangeTools />
          <Separator orientation="vertical" />
          <ToolbarMenu label={t("toolbar.more")} icon={<Ellipsis />} named>
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() =>
                  openDialog({ kind: "add-operation", preset: "pcb" })
                }
              >
                <CircuitBoard />
                <MenuTool
                  label={t("toolbar.pcb")}
                  description={t("toolbar.pcbDescription")}
                />
              </DropdownMenuItem>
              {onSurvey && (
                <DropdownMenuCheckboxItem
                  checked={surveyOpen}
                  onCheckedChange={onSurvey}
                >
                  <History />
                  <MenuTool
                    label={t("survey.title")}
                    description={t("survey.description")}
                  />
                </DropdownMenuCheckboxItem>
              )}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                disabled={rulesReason !== null}
                onClick={() => checkPlateDesignRules(workspace.state)}
              >
                <ShieldCheck />
                <MenuTool
                  label={t("toolbar.checkDesignRules")}
                  description={t("toolbar.checkDesignRulesDescription")}
                  reason={rulesReason}
                />
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => openDialog({ kind: "workspace-settings" })}
              >
                <Settings2 />
                <MenuTool
                  label={t("toolbar.workspaceSettings")}
                  description={t("toolbar.workspaceSettingsDescription")}
                />
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </ToolbarMenu>
        </div>
      </TooltipProvider>
    </Card>
  )
}
