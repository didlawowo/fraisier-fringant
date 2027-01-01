import { Outlet, createFileRoute } from "@tanstack/react-router"
import { useDeviceProfileSync } from "@/app/fixtures/use-device-profile-sync"
import { useStoredAnchorsSync } from "@/app/fixtures/use-stored-anchors-sync"
import { useMachineOriginSync } from "@/app/workspace/use-machine-origin-sync"
import { SectionErrorPlacement } from "@/features/error-report/error-fallback"
import { MachineDrawer } from "@/features/device/machine-drawer"
import { ReconnectButton } from "@/features/device/reconnect-button"
import { JobIndicator } from "@/features/job/job-indicator"
import { ProbedStockPlacer } from "@/features/job/use-probed-stock"
import { MeasureRunner } from "@/features/measure/measure-runner"
import { FileDropZone } from "@/features/shell/file-drop-zone"
import { MachineMenu } from "@/features/shell/machine-menu"
import { ProgramToggle, WorkspaceTabs } from "@/features/shell/workspace-tabs"
import {
  SupervisionBadge,
  SupervisionNotices,
} from "@/features/supervision/supervision-notices"
import { useToolPictures } from "@/features/tool-library"

export const Route = createFileRoute("/_workspace")({
  component: WorkspaceLayout,
})

function WorkspaceLayout() {
  useDeviceProfileSync()
  useStoredAnchorsSync()
  useMachineOriginSync()
  useToolPictures()
  return (
    <FileDropZone>
      <ProbedStockPlacer />
      <MeasureRunner />
      <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-background">
        {/* Doubles as the desktop title bar: it drags the window and clears the traffic lights. */}
        <header className="flex shrink-0 items-center justify-between gap-4 border-b ps-[env(titlebar-area-x,--spacing(3))] pe-3 [app-region:drag] *:[app-region:no-drag]">
          <WorkspaceTabs />
          <div className="flex shrink-0 items-center gap-2">
            <SupervisionBadge />
            <JobIndicator />
            <ProgramToggle />
            <ReconnectButton />
            <MachineMenu />
          </div>
        </header>
        <div className="relative flex min-h-0 flex-1">
          <SectionErrorPlacement>
            <Outlet />
            <MachineDrawer />
          </SectionErrorPlacement>
        </div>
        {/* Last, so that one appearing never moves Stop from under the pointer. */}
        <SupervisionNotices />
      </div>
    </FileDropZone>
  )
}
