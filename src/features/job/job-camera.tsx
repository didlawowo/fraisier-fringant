import { useTranslation } from "react-i18next"
import { ArrowLeftRight, Camera, Minus, ZoomIn, ZoomOut } from "lucide-react"
import { cn } from "cn"
import type { FrameSource } from "@/app/job/frame"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import {
  CameraFeedButton,
  DeviceCamera,
} from "@/components/workspace/device-camera"
import { SimulatedCamera } from "@/features/viewer/simulated-camera"
import { useMachineHeadline } from "@/features/device/use-machine-headline"
import { isSimulator } from "@/machine/contract"
import { useMachineSnapshot } from "@/platform/machine"
import type { JobSubject } from "./job-view"
import { useStoredFlag } from "./use-stored-flag"

/** Over the enlarged picture: whether what is seen really moves. */
function CameraState({ simulator }: { simulator: boolean }) {
  const { t } = useTranslation("shell")
  const headline = useMachineHeadline()
  return (
    <div className="pointer-events-none absolute bottom-3 left-3 flex gap-1">
      <Badge variant={headline === "alarm" ? "destructive" : "secondary"}>
        {t(`machine.states.${headline}`)}
      </Badge>
      {simulator && (
        <Badge variant="secondary">{t("machine.simulation")}</Badge>
      )}
    </div>
  )
}

/**
 * The machine camera at the top right of the Job tab's 3D view, while a machine with a camera is
 * connected; on the simulator, the shown plate as its camera would see it, at the 3D view's frames
 * while a job there is followed. Zoomed, it is twice the size. Minimized, it leaves a button where
 * Minimize was that shows it again, and a started stream resumes. While a measure runs it can
 * swap places with the 3D view: the same player stays mounted, so its stream is not cut.
 */
export function JobCamera({
  shown,
  frames,
  swap = null,
}: {
  shown: JobSubject | null
  /** The frames of the shown plate's plan the 3D view draws, while its job is followed. */
  frames?: FrameSource
  /** While a measure runs: whether it fills the centre, and what swaps it with the 3D view. */
  swap?: { readonly large: boolean; readonly toggle: () => void } | null
}) {
  const { t } = useTranslation("job")
  const { connection, features } = useMachineSnapshot()
  const [minimized, setMinimized] = useStoredFlag(
    "openspindle:job-camera-minimized"
  )
  const [zoomed, setZoomed] = useStoredFlag("openspindle:job-camera-zoomed")
  if (!connection.device || features?.camera !== true) return null
  const large = swap?.large ?? false
  const swapTitle = large ? t("camera.show3d") : t("camera.enlarge")
  return (
    <div className={large ? "relative min-h-0 flex-1" : "contents"}>
      {minimized && !large && (
        <Card className="absolute top-5 right-19 z-10 p-1 shadow-lg">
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
        hidden={minimized && !large}
        autoStart={large}
        simulated={<SimulatedCamera shown={shown} frames={frames} />}
        className={
          large
            ? "aspect-auto size-full rounded-none"
            : cn(
                "absolute top-4 right-18 z-10 max-w-[calc(100%-6rem)] shadow-lg",
                zoomed ? "w-160" : "w-80"
              )
        }
        actions={
          <>
            {swap && !large && (
              <CameraFeedButton
                aria-label={swapTitle}
                title={swapTitle}
                onClick={swap.toggle}
              >
                <ArrowLeftRight />
              </CameraFeedButton>
            )}
            {!large && (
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
            )}
          </>
        }
      />
      {large && (
        <>
          <CameraFeedButton
            className="absolute top-2 left-2"
            size="sm"
            onClick={swap?.toggle}
          >
            <ArrowLeftRight data-icon="inline-start" />
            {swapTitle}
          </CameraFeedButton>
          <CameraState simulator={isSimulator(connection.device)} />
        </>
      )}
    </div>
  )
}
