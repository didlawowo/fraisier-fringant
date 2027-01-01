import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { ChevronDown, CircleAlert } from "lucide-react"
import { useWorkspace } from "@/app/workspace/workspace-context"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  isPlaceProblem,
  suggestedPlace,
} from "@/domain/cutting/suggested-place"
import { dimensions } from "@/domain/cutting/contour-setup"
import type { KeyedDiagnostic } from "@/domain/diagnostics"
import { kitForPlate } from "@/domain/fixtures/catalog"
import type { Plate } from "@/domain/plate/plate"
import { DiagnosticsList } from "@/features/prepare/inspector/diagnostics-list"
import { shownNumber, shownText } from "@/i18n/renderer"
import { leadingFirst } from "./shown-problems"
import { contourExtraKey, useContour } from "./use-contour"

const REASONS = {
  "contour-outside-stock": "cut.blocked.outside",
  "contour-over-cutout": "cut.blocked.cutout",
  "contour-hits-clamp": "cut.blocked.clamp",
  "contour-hits-screw": "cut.blocked.screw",
  "contour-hits-obstacle": "cut.blocked.obstacle",
  "contour-holder-hits": "cut.blocked.holder",
  "contour-touches-other-cut": "cut.blocked.otherCut",
  "contour-stock-not-held": "cut.blocked.notHeld",
} as const

const reasonOf = (code: string) =>
  code in REASONS ? REASONS[code as keyof typeof REASONS] : null

/**
 * What is wrong with a contour: one message when it cannot be cut, every problem behind its
 * details, and the nearest place where it can, which only a click moves it to.
 */
export function ContourProblems({
  plate,
  id,
  diagnostics,
}: {
  plate: Plate
  id: string
  diagnostics: readonly KeyedDiagnostic[]
}) {
  const { t } = useTranslation("prepare")
  const tools = useWorkspace((state) => state.tools)
  const plates = useWorkspace((state) => state.plates)
  const contour = useContour(plate, id)
  const problems = leadingFirst([
    ...diagnostics,
    ...(contour?.extra.map((diagnostic, index) => ({
      key: contourExtraKey(index),
      diagnostic,
    })) ?? []),
  ])
  const leading = problems.at(0)?.diagnostic
  const misplaced = problems.some(({ diagnostic }) =>
    isPlaceProblem(diagnostic)
  )
  const operation = contour?.operation
  const place = useMemo(
    () =>
      misplaced && operation
        ? suggestedPlace(plate, operation, tools, kitForPlate(plate), plates)
        : null,
    [misplaced, operation, plate, tools, plates]
  )
  if (!contour || leading?.severity !== "error")
    return <DiagnosticsList plate={plate} diagnostics={problems} />
  // No place holds a stock that nothing clamps: that is what to resolve, rather than the place.
  const unheld =
    misplaced && !place
      ? problems.find(
          ({ diagnostic }) => diagnostic.code === "contour-stock-not-held"
        )
      : undefined
  const main = unheld?.diagnostic ?? leading
  const reason = reasonOf(main.code)
  const from = dimensions(contour.source.shape)
  const to = place && dimensions(place.shape)
  return (
    <Alert variant="warning">
      <CircleAlert />
      <AlertTitle>
        {t(misplaced && !unheld ? "cut.blocked.here" : "cut.blocked.title")}
      </AlertTitle>
      <AlertDescription className="flex flex-col gap-2 [&_p:not(:last-child)]:mb-0">
        <p>{reason ? t(reason) : shownText(main.message)}</p>
        {misplaced && !place && !unheld && <p>{t("cut.blocked.nowhere")}</p>}
        {place && to && (
          <Button variant="warning" onClick={() => contour.commit(place)}>
            {t("cut.blocked.place", {
              distance: shownNumber(
                Math.hypot(to.x - from.x, to.y - from.y),
                0
              ),
            })}
          </Button>
        )}
        <Collapsible className="flex flex-col gap-2">
          <CollapsibleTrigger
            render={<Button variant="ghost" size="sm" className="self-start" />}
          >
            <ChevronDown />
            {t("cut.blocked.details", { count: problems.length })}
          </CollapsibleTrigger>
          <CollapsibleContent>
            <DiagnosticsList plate={plate} diagnostics={problems} />
          </CollapsibleContent>
        </Collapsible>
      </AlertDescription>
    </Alert>
  )
}
