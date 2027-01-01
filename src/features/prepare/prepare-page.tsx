import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { ChevronDown } from "lucide-react"
import { useDefaultLayout } from "react-resizable-panels"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"
import { VersionTimeline } from "@/features/history/version-timeline"
import { useArrangeSelection } from "./arrange/arrange-state"
import { PrepareInspector } from "./inspector/prepare-inspector"
import { PlateTree } from "./plate-tree/plate-tree"
import { PrepareViewer } from "./prepare-viewer"
import { usePrepareSelection } from "./plate-tree/use-prepare-selection"
import { BedSetupField } from "./sidebar-header"
import { StartInvite, useEmptyBed } from "./start-invite"

/** The side panel of an empty bed: how to begin, then its plate, whose settings are folded away. */
function StartPanel() {
  const { t } = useTranslation("prepare")
  const { panel } = usePrepareSelection()
  const [open, setOpen] = useState(panel !== undefined)
  const selected = useArrangeSelection()
  // Selecting something of the plate's setup shows its settings, another thing of the same panel
  // too. The machine's bed has none.
  useEffect(() => {
    if (panel) setOpen(true)
  }, [panel])
  useEffect(() => {
    if (selected && selected.item.kind !== "bed") setOpen(true)
  }, [selected])
  return (
    <>
      <StartInvite />
      <PlateTree className="max-h-[35%] shrink-0 border-t" />
      <Collapsible
        open={open}
        onOpenChange={setOpen}
        className="flex min-h-0 flex-1 flex-col border-t"
      >
        <CollapsibleTrigger
          render={
            <Button
              variant="ghost"
              className="m-2 shrink-0 justify-between px-2"
            />
          }
        >
          {t("inspector.plateSettings")}
          <ChevronDown data-icon="inline-end" />
        </CollapsibleTrigger>
        <CollapsibleContent className="flex min-h-0 flex-1 flex-col">
          <div className="shrink-0 px-3 pb-3">
            <BedSetupField />
          </div>
          <PrepareInspector />
        </CollapsibleContent>
      </Collapsible>
    </>
  )
}

/** Plates and their operations: set up stock, tools and fixtures, and preview them on the bed. */
export function PreparePage() {
  const { t } = useTranslation("prepare")
  const empty = useEmptyBed()
  const { operationId } = usePrepareSelection()
  const layout = useDefaultLayout({
    id: "openspindle-prepare",
    panelIds: ["sidebar", "viewer"],
    onlySaveAfterUserInteractions: true,
  })
  return (
    <ResizablePanelGroup
      orientation="horizontal"
      className="min-h-0 flex-1"
      defaultLayout={layout.defaultLayout}
      onLayoutChanged={layout.onLayoutChanged}
    >
      <ResizablePanel
        id="sidebar"
        defaultSize={420}
        minSize={320}
        maxSize={640}
        groupResizeBehavior="preserve-pixel-size"
      >
        <aside className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden">
          {empty && !operationId ? (
            <StartPanel />
          ) : (
            <>
              <div className="flex shrink-0 flex-col gap-3 p-3">
                <BedSetupField />
              </div>
              <PlateTree className="max-h-[45%] shrink-0" />
              <PrepareInspector />
            </>
          )}
        </aside>
      </ResizablePanel>
      <ResizableHandle withHandle aria-label={t("page.resizeSidePanel")} />
      <ResizablePanel id="viewer" minSize={320}>
        <div className="flex h-full min-h-0 flex-col">
          <div className="min-h-0 flex-1">
            <PrepareViewer />
          </div>
          <VersionTimeline />
        </div>
      </ResizablePanel>
    </ResizablePanelGroup>
  )
}
