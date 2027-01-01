import { useEffect, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { useQuery } from "@tanstack/react-query"
import { ArrowRight, TriangleAlert } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { deeperThanStock, thicknessFit } from "@/domain/cutting/part/setup"
import type { PartFace, PartShape } from "@/domain/cutting/part/source"
import type { ModelRecord } from "@/domain/models/model"
import type { Stock } from "@/domain/stock/stock"
import { partMesh } from "@/formats/models/part-mesh"
import { shownNumber } from "@/i18n/renderer"
import { useHost } from "@/platform/host-context"
import { FACES, readFaces, suggestedFace } from "./part-faces"
import { PartFaceScene } from "./part-face-scene"

function useModelFaces(model: ModelRecord) {
  const store = useHost().models
  return useQuery({
    queryKey: ["models", "faces", model.id],
    queryFn: async () => {
      const glb = await store.mesh(model.id)
      if (!glb) throw new Error("The model is not in the Models library.")
      const mesh = await partMesh(glb)
      const faces = readFaces(mesh)
      return { mesh, faces, suggested: suggestedFace(faces) }
    },
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
  })
}

type Mesh = Awaited<ReturnType<typeof partMesh>>

function FaceView({
  mesh,
  face,
  name,
  onPick,
}: {
  mesh: Mesh
  face: PartFace
  name: string
  onPick: (face: PartFace) => void
}) {
  const { t } = useTranslation("prepare")
  const container = useRef<HTMLDivElement>(null)
  const scene = useRef<PartFaceScene | null>(null)
  const pick = useRef(onPick)
  const [unavailable, setUnavailable] = useState(false)
  useEffect(() => {
    pick.current = onPick
  }, [onPick])
  useEffect(() => {
    if (!container.current) return
    const view = new PartFaceScene(container.current, {
      pick: (next) => pick.current(next),
      unavailable: () => setUnavailable(true),
    })
    view.setMesh(mesh)
    scene.current = view
    return () => {
      view.dispose()
      scene.current = null
    }
  }, [mesh])
  useEffect(() => scene.current?.show(face), [mesh, face])
  return (
    <div
      ref={container}
      className="relative h-80 overflow-hidden rounded-md border bg-muted/40 [&>canvas]:block"
      aria-label={t("part.viewAria", { name })}
    >
      {unavailable && (
        <p className="absolute inset-0 grid place-items-center p-4 text-center text-xs text-muted-foreground">
          {t("part.viewUnavailable")}
        </p>
      )}
    </div>
  )
}

/** Which of the model's faces looks up at the cutter: the best one, unless another is clicked. */
export function FaceStep({
  model,
  stock,
  onChosen,
}: {
  model: ModelRecord
  stock: Stock
  onChosen: (face: PartFace, shape: PartShape) => void
}) {
  const { t } = useTranslation("prepare")
  const query = useModelFaces(model)
  const [picked, pick] = useState<PartFace | null>(null)
  if (query.error)
    return (
      <Alert variant="destructive">
        <AlertDescription>{t("part.unreadable")}</AlertDescription>
      </Alert>
    )
  if (!query.data)
    return (
      <p role="status" className="flex items-center gap-2">
        <Spinner />
        {t("part.reading")}
      </p>
    )
  const { mesh, faces, suggested } = query.data
  const face = picked ?? suggested ?? "top"
  const reading = faces.find((item) => item.face === face)?.reading
  const shape = reading?.ok ? reading.value : null
  const size = (value: number) => shownNumber(value, 2)
  const refusal = () => {
    if (!reading) return null
    if (!reading.ok) return t(`part.refused.${reading.error}`)
    if (thicknessFit(reading.value, stock) === "different")
      return t("part.refused.thickness", {
        model: size(reading.value.height),
        stock: size(stock.height),
      })
    return deeperThanStock(reading.value, stock)
      ? t("part.refused.stock", { stock: size(stock.height) })
      : null
  }
  const refused = refusal()
  return (
    <div className="flex flex-col gap-3">
      <p>{t("part.faceHint")}</p>
      <FaceView mesh={mesh} face={face} name={model.name} onPick={pick} />
      <ToggleGroup
        aria-label={t("part.faceAria")}
        variant="outline"
        className="flex-wrap"
        value={[face]}
        onValueChange={([next]) => {
          if (next) pick(next as PartFace)
        }}
      >
        {FACES.map((item) => (
          <ToggleGroupItem key={item} value={item}>
            {t(`part.face.${item}`)}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      {refused !== null && (
        <Alert variant="destructive">
          <TriangleAlert />
          <AlertTitle>
            {t(suggested ? "part.refused.title" : "part.refused.never")}
          </AlertTitle>
          <AlertDescription>{refused}</AlertDescription>
        </Alert>
      )}
      {shape && refused === null && (
        <p className="font-numeric" aria-live="polite">
          {t("part.summary", {
            count: shape.levels.length,
            size: [shape.width, shape.depth, shape.height]
              .map(size)
              .join(" × "),
          })}
        </p>
      )}
      {shape && refused === null && thicknessFit(shape, stock) === "close" && (
        <p>
          {t("part.close", {
            stock: size(stock.height),
            model: size(shape.height),
          })}
        </p>
      )}
      <Button
        disabled={!shape || refused !== null}
        onClick={() => shape && onChosen(face, shape)}
      >
        {t("part.next")}
        <ArrowRight data-icon="inline-end" />
      </Button>
    </div>
  )
}
