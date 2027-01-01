import { useEffect, useState } from "react"
import { useTranslation } from "react-i18next"
import { CircleStop } from "lucide-react"
import {
  useCompiledPlate,
  useSelectedPlate,
} from "@/app/workspace/workspace-context"
import { DeviceCamera } from "@/components/workspace/device-camera"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { SimulatedCamera } from "@/features/viewer/simulated-camera"
import { useMachineSnapshot } from "@/platform/machine"
import { requestStop, useBedPicture } from "./bed-picture"
import type { Shooting } from "./bed-picture"
import { photoSecondsLeft, photoStage } from "./photo-time"

/** The time, every second while mounted. */
function useSeconds() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  return now
}

/** While the bed is photographed: what the camera sees, which photo it is at and the time left. */
export function PhotoProgress() {
  const { shooting } = useBedPicture()
  return shooting && <ShootingCard shooting={shooting} />
}

function ShootingCard({ shooting }: { shooting: Shooting }) {
  const { t } = useTranslation("prepare")
  const now = useSeconds()
  const plate = useSelectedPlate()
  const compiled = useCompiledPlate(plate)
  const { connection, features } = useMachineSnapshot()
  const { timing, lastTook, stopRequested } = useBedPicture()
  const { done, total } = shooting
  const stage = photoStage(shooting)
  const left =
    timing && stage === "photo"
      ? photoSecondsLeft(shooting, timing, lastTook, now)
      : null
  const steps = {
    photo: t("bedPhoto.step", { number: done + 1, total }),
    parking: t("bedPhoto.parking"),
    assembling: t("toolbar.photoAssembling"),
  }
  const step = steps[stage]
  return (
    <Card
      size="sm"
      className="absolute bottom-4 left-4 z-20 w-80 max-w-[calc(100%-2rem)]"
      role="region"
      aria-label={t("bedPhoto.progress")}
    >
      <CardHeader>
        <CardTitle aria-live="polite">{step}</CardTitle>
        <CardDescription>
          {left === null
            ? t("bedPhoto.nothingCut")
            : t("bedPhoto.timeLeft", { count: left })}
        </CardDescription>
        <CardAction>
          <Button
            variant="outline"
            size="sm"
            disabled={stopRequested}
            onClick={requestStop}
          >
            <CircleStop data-icon="inline-start" />
            {t("bedPhoto.stop")}
          </Button>
        </CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <Progress value={(done / total) * 100} aria-label={step} />
        {features?.camera === true && (
          <DeviceCamera
            device={connection.device}
            available
            variant="overlay"
            autoStart
            className="w-full"
            simulated={
              <SimulatedCamera
                shown={plate && compiled && { plate, compiled }}
              />
            }
          />
        )}
      </CardContent>
    </Card>
  )
}
