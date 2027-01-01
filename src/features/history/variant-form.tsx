import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { GitBranch } from "lucide-react"
import {
  useWorkspace,
  useWorkspaceStore,
} from "@/app/workspace/workspace-context"
import { OptionSelect } from "@/components/option-select"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { ReasonButton } from "@/components/workspace/reason-button"
import { plateLabel } from "@/domain/plate/plate"
import type { ProjectVersion } from "@/domain/workspace/versions"
import {
  StockMaterialSelect,
  StockSizeFields,
} from "@/features/prepare/stock/stock-size-fields"
import { shownText } from "@/i18n/renderer"
import { variantCommands, variantEffects } from "./variant"
import type { VariantEffects, VariantStocks } from "./variant"
import { NAME_LIMIT } from "./version-timeline"

/** A new branch from the version, with the pieces' stock changed on the way. */
export function VariantForm({
  version,
  reason,
  onMade,
}: {
  version: ProjectVersion
  /** Why no variant can be made now; null when one can. */
  reason: string | null
  onMade: () => void
}) {
  const { t } = useTranslation("history")
  const { t: tPrepare } = useTranslation("prepare")
  const workspace = useWorkspaceStore()
  const state = useWorkspace((current) => current)
  const pieces = version.plates.filter(({ setup }) => setup.stock)
  const [name, setName] = useState("")
  const [plateId, setPlateId] = useState(
    () =>
      pieces.find(({ id }) => id === workspace.state.selectedPlateId)?.id ??
      pieces.at(0)?.id
  )
  const [stocks, setStocks] = useState<VariantStocks>({})
  const piece = pieces.find(({ id }) => id === plateId)
  const stock = piece && (stocks[piece.id] ?? piece.setup.stock)
  const effects = useMemo(
    () => variantEffects(state, version, stocks),
    [state, version, stocks]
  )

  // The schema's message ends with the field's path, which names nothing the user typed.
  const refused = effects.ok
    ? null
    : shownText(effects.error).replace(/ \([\w.]+\)$/, "")
  const blocked = reason ?? refused

  const make = () => {
    const result = workspace.dispatch({
      type: "batch",
      commands: [
        ...variantCommands(version, stocks),
        { type: "version.keep", name },
      ],
    })
    if (result.ok) onMade()
    else toast.error(t("variantFailed"), { description: result.error })
  }

  return (
    <form
      className="flex flex-col items-start gap-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (!blocked) make()
      }}
    >
      <FieldGroup className="gap-4">
        <Field>
          <FieldLabel htmlFor="variant-name">{t("variantName")}</FieldLabel>
          <Input
            id="variant-name"
            maxLength={NAME_LIMIT}
            placeholder={t("namePlaceholder")}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <FieldDescription>{t("variantHint")}</FieldDescription>
        </Field>
        {piece && stock && (
          <>
            <Field>
              <FieldLabel htmlFor="variant-piece">
                {t("variantPiece")}
              </FieldLabel>
              <OptionSelect
                id="variant-piece"
                className="w-full"
                options={pieces.map((plate) => ({
                  value: plate.id,
                  label: plateLabel(plate, version.plates.indexOf(plate)),
                }))}
                value={piece.id}
                onValueChange={setPlateId}
              />
            </Field>
            <Field>
              <FieldLabel htmlFor="variant-material">
                {tPrepare("stock.material")}
              </FieldLabel>
              <StockMaterialSelect
                id="variant-material"
                stock={stock}
                onChange={(next) => setStocks({ ...stocks, [piece.id]: next })}
              />
            </Field>
            <StockSizeFields
              key={piece.id}
              id="variant"
              setup={piece.setup}
              stock={stock}
              onChange={(next) => setStocks({ ...stocks, [piece.id]: next })}
            />
          </>
        )}
      </FieldGroup>
      {effects.ok ? (
        <Effects effects={effects.value} />
      ) : (
        <FieldError>{refused}</FieldError>
      )}
      <ReasonButton
        type="submit"
        variant="outline"
        label={t("variant")}
        reason={blocked}
      >
        <GitBranch data-icon="inline-start" />
        {t("variant")}
      </ReasonButton>
    </form>
  )
}

/** A problem without the operation's name it may start with, which its line already gives. */
function withoutName(problem: string, operation: string) {
  const name = shownText(operation)
  return problem.startsWith(name)
    ? problem.slice(name.length).replace(/^\s*:\s*/, "")
    : problem
}

/** What the variant changes, and what of the work has to be done again for it. */
function Effects({
  effects: { differences, measure, operations },
}: {
  effects: VariantEffects
}) {
  const { t } = useTranslation("history")
  return (
    <section className="flex flex-col gap-1" aria-live="polite">
      <h4 className="text-sm font-medium">{t("effects.title")}</h4>
      {!differences.length && measure !== "redo" && (
        <p className="text-sm text-muted-foreground">{t("effects.none")}</p>
      )}
      <ul className="flex flex-col gap-1 text-sm">
        {differences.map(({ plate, index, changes }) => (
          <li key={plate.id}>
            {t("difference", {
              plate: shownText(plateLabel(plate, index)),
              changes: changes
                .map((change) => t(`changes.${change}`))
                .join(", "),
            })}
          </li>
        ))}
        {measure && (
          <li>
            {t(
              measure === "kept" ? "effects.measureKept" : "effects.measureRedo"
            )}
          </li>
        )}
        {operations.map(({ operation, problem }) => (
          <li key={operation.id}>
            {t(problem ? "effects.operationRedo" : "effects.operation", {
              name: shownText(operation.name),
              reason:
                problem && withoutName(shownText(problem), operation.name),
            })}
          </li>
        ))}
      </ul>
    </section>
  )
}
