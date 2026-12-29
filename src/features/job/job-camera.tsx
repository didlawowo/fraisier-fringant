import { useTranslation } from "react-i18next"
import { ArrowLeftRight, Camera, Minus, ZoomIn, ZoomOut } from "lucide-react"
import { cn } from "cn"
import type { FrameSource } from "@/app/job/frame"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  CameraFeedButton,
  DeviceCamera,
} from "@/components/workspace/device-camera"
import { SimulatedCamera } from "@/features/viewer/simulated-camera"
import { machineHeadline } from "@/features/device/machine-controls"
import { isSimulator } from "@/machine/contract"
import { useMachineSnapshot } from "@/platform/machine"
import type { JobSubject } from "./job-view"
import { useStoredFlag } from "./use-stored-flag"

/**
 * The machine camera at the top right of the Job tab's 3D view, while a machine with a camera is
 * connected; on the simulator, the shown plate as its camera would see it, at the 3D view's frames
 * while a job there is followed. Zoomed, it is twice the size. Minimized, it leaves a button where
 * Minimize was that shows it again, and a started stream resumes. During a measure, the same camera
 * can fill the viewer or take the thumbnail's place without being remounted.
 */
export function JobCamera({
  shown,
  frames,
  measure = false,
  large = false,
  onToggle,
}: {
  shown: JobSubject | null
  /** The frames of the shown plate's plan the 3D view draws, while its job is followed. */
  frames?: FrameSource
  /** A running bed measure uses the viewer's central and thumbnail places. */
  measure?: boolean
  /** The camera fills the viewer; otherwise the 3D view does. */
  large?: boolean
  onToggle?: () => void
}) {
  const { t } = useTranslation("job")
  const { t: deviceT } = useTranslation("device")
  const snapshot = useMachineSnapshot()
  const { connection, features } = snapshot
  const [minimized, setMinimized] = useStoredFlag(
    "openspindle:job-camera-minimized"
  )
  const [zoomed, setZoomed] = useStoredFlag("openspindle:job-camera-zoomed")
  const headline = machineHeadline(snapshot, Date.now())
  const simulator = !!connection.device && isSimulator(connection.device)
  if (!connection.device || features?.camera !== true) return null
  if (measure) {
    return (
      <div
        className={cn(
          "relative min-h-0 overflow-hidden",
          large ? "flex-1" : "h-40 shrink-0"
        )}
      >
        <DeviceCamera
          device={connection.device}
          available
          variant="overlay"
          simulated={<SimulatedCamera shown={shown} frames={frames} />}
          className="size-full"
        />
        <CameraFeedButton
          className="absolute top-2 left-2 z-30"
          aria-label={large ? t("camera.show3d") : t("camera.showCamera")}
          title={large ? t("camera.show3d") : t("camera.showCamera")}
          onClick={onToggle}
        >
          <ArrowLeftRight />
        </CameraFeedButton>
        {large && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-center justify-between gap-2 bg-neutral-950/70 px-3 py-2 text-sm text-white">
            <span>
              {deviceT(`states.${headline}`, { defaultValue: headline })}
            </span>
            {simulator && <span>{t("camera.simulation")}</span>}
          </div>
        )}
      </div>
    )
  }
  return (
    <>
      {minimized && (
        <Card className="absolute top-5 right-5 z-10 p-1 shadow-lg">
          <Button
            variant="ghost"
            size="icon-sm"
            type="button"
            aria-label={t("camera.show")}
            title={t("camera.show")}
            onClick={() => setMinimized(false)}
          >
            <Camera />
          </Button>
        </Card>
      )}
      <DeviceCamera
        device={connection.device}
        available
        variant="overlay"
        hidden={minimized}
        simulated={<SimulatedCamera shown={shown} frames={frames} />}
        className={cn(
          "absolute top-4 right-4 z-10 max-w-[calc(100%-6rem)] shadow-lg",
          zoomed ? "w-160" : "w-80"
        )}
        actions={
          <>
            <CameraFeedButton
              aria-label={zoomed ? t("camera.zoomOut") : t("camera.zoomIn")}
              title={
                zoomed ? t("camera.zoomOutTitle") : t("camera.zoomInTitle")
              }
              onClick={() => setZoomed(!zoomed)}
            >
              {zoomed ? <ZoomOut /> : <ZoomIn />}
            </CameraFeedButton>
            <CameraFeedButton
              aria-label={t("camera.minimize")}
              title={t("camera.minimizeTitle")}
              onClick={() => setMinimized(true)}
            >
              <Minus />
            </CameraFeedButton>
          </>
        }
      />
    </>
  )
}
