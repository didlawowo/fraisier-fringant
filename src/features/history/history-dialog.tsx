import { useMemo, useState } from "react"
import { useTranslation } from "react-i18next"
import { GitBranch, Pencil, RotateCcw, Trash2 } from "lucide-react"
import {
  useWorkspace,
  useWorkspaceStore,
} from "@/app/workspace/workspace-context"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import { InlineNameInput } from "@/components/workspace/inline-name-input"
import { ReasonButton } from "@/components/workspace/reason-button"
import { plateLabel } from "@/domain/plate/plate"
import {
  currentBranch,
  movesOnBed,
  plateDifferences,
  versionBranches,
} from "@/domain/workspace/version-tree"
import type { VersionBranch } from "@/domain/workspace/version-tree"
import type { ProjectVersion } from "@/domain/workspace/versions"
import type { WorkspaceCommand } from "@/domain/workspace/workspace"
import { isUnderWay } from "@/features/job/job-phase"
import { useJobView } from "@/features/job/use-job-view"
import { useMeasure } from "@/features/measure/measure-store"
import { AppDialog } from "@/features/shell/app-dialog"
import { shownText } from "@/i18n/renderer"
import { NAME_LIMIT, NO_VERSIONS } from "./version-timeline"

/** Every branch, what a version changes to the work shown, and what can be done with it. */
export function HistoryDialog({
  versionId,
  onClose,
}: {
  versionId?: string
  onClose: () => void
}) {
  const { t } = useTranslation("history")
  const versions = useWorkspace((state) => state.versions ?? NO_VERSIONS)
  const currentId = useWorkspace((state) => state.currentVersionId ?? null)
  const branches = useMemo(() => versionBranches(versions), [versions])
  const [chosenId, setChosenId] = useState(versionId ?? currentId)
  const chosen =
    versions.find(({ id }) => id === chosenId) ??
    currentBranch(branches, currentId)?.versions.at(-1)
  return (
    <AppDialog
      title={t("title")}
      description={t("description")}
      width="wide"
      onClose={onClose}
    >
      {chosen ? (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex min-w-0 flex-col gap-4">
            {branches.map((branch) => (
              <Branch
                key={branch.versions[0].id}
                branch={branch}
                chosenId={chosen.id}
                currentId={currentId}
                onChoose={setChosenId}
              />
            ))}
          </div>
          <Chosen
            key={chosen.id}
            version={chosen}
            current={chosen.id === currentId}
            onClose={onClose}
          />
        </div>
      ) : (
        <p className="text-sm text-muted-foreground">{t("empty")}</p>
      )}
    </AppDialog>
  )
}

function useDate() {
  const { i18n } = useTranslation()
  const format = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: "medium",
    timeStyle: "short",
  })
  return ({ createdAt }: ProjectVersion) => format.format(createdAt)
}

function Branch({
  branch: { from, versions },
  chosenId,
  currentId,
  onChoose,
}: {
  branch: VersionBranch
  chosenId: string
  currentId: string | null
  onChoose: (id: string) => void
}) {
  const { t } = useTranslation("history")
  const date = useDate()
  const title = from ? t("from", { name: from.name }) : t("start")
  return (
    <section className="flex flex-col gap-1" aria-label={title}>
      <h3 className="flex items-center gap-1.5 text-sm text-muted-foreground">
        {from && <GitBranch className="size-4 shrink-0" aria-hidden />}
        <span className="truncate">{title}</span>
      </h3>
      <ol className="flex flex-col gap-1">
        {versions.map((version) => (
          <li key={version.id}>
            <Button
              variant={version.id === chosenId ? "secondary" : "ghost"}
              className="w-full justify-start"
              aria-pressed={version.id === chosenId}
              onClick={() => onChoose(version.id)}
            >
              <span className="min-w-0 truncate">{version.name}</span>
              {version.id === currentId && (
                <Badge variant="outline">{t("current")}</Badge>
              )}
              <span className="ml-auto font-numeric text-muted-foreground">
                {date(version)}
              </span>
            </Button>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Chosen({
  version,
  current,
  onClose,
}: {
  version: ProjectVersion
  current: boolean
  onClose: () => void
}) {
  const { t } = useTranslation("history")
  const date = useDate()
  const workspace = useWorkspaceStore()
  const plates = useWorkspace((state) => state.plates)
  const underWay = isUnderWay(useJobView(), useMeasure())
  const [renaming, setRenaming] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [name, setName] = useState("")
  const differences = useMemo(
    () => plateDifferences(version.plates, plates),
    [version, plates]
  )
  const reason = underWay ? t("underWay") : null

  const send = (command: WorkspaceCommand, failed: string) => {
    const result = workspace.dispatch(command)
    if (!result.ok) toast.error(failed, { description: result.error })
    return result.ok
  }
  /** Says what is on the bed may no longer be where the plates put it. */
  const taken = (done: string) => {
    if (movesOnBed(differences))
      toast.warning(done, { description: t("checkPosition") })
    else toast.success(done)
    onClose()
  }
  const back = { type: "version.return", versionId: version.id } as const
  const takeBack = () => {
    if (send(back, t("returnFailed")))
      taken(t("returned", { name: version.name }))
  }
  const branchOff = () => {
    const commands = [back, { type: "version.keep", name } as const]
    if (send({ type: "batch", commands }, t("variantFailed")))
      taken(t("variantMade"))
  }

  return (
    <section className="flex min-w-0 flex-col gap-4" aria-label={version.name}>
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          {renaming ? (
            <InlineNameInput
              name={version.name}
              label={t("name")}
              maxLength={NAME_LIMIT}
              onSave={(next) =>
                send(
                  { type: "version.rename", versionId: version.id, name: next },
                  t("renameFailed")
                )
              }
              onDone={() => setRenaming(false)}
            />
          ) : (
            <h3 className="min-w-0 flex-1 truncate text-lg font-medium">
              {version.name}
            </h3>
          )}
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("rename", { name: version.name })}
            onClick={() => setRenaming(true)}
          >
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label={t("remove", { name: version.name })}
            onClick={() => setRemoving(true)}
          >
            <Trash2 />
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          {date(version)}
          {current && ` · ${t("current")}`}
        </p>
      </div>

      <div className="flex flex-col gap-1">
        <h4 className="text-sm font-medium">{t("differences")}</h4>
        {differences.length ? (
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
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">{t("same")}</p>
        )}
      </div>

      <div className="flex flex-col items-start gap-2">
        <ReasonButton label={t("return")} reason={reason} onClick={takeBack}>
          <RotateCcw data-icon="inline-start" />
          {t("return")}
        </ReasonButton>
        <p className="text-sm text-muted-foreground">{t("keptFirst")}</p>
      </div>

      <form
        className="flex flex-col items-start gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          if (!reason) branchOff()
        }}
      >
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
        <ReasonButton
          type="submit"
          variant="outline"
          label={t("variant")}
          reason={reason}
        >
          <GitBranch data-icon="inline-start" />
          {t("variant")}
        </ReasonButton>
      </form>

      <AlertDialog open={removing} onOpenChange={setRemoving}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t("removeTitle", { name: version.name })}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t("removeDescription")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel autoFocus>{t("cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                setRemoving(false)
                send(
                  { type: "version.remove", versionId: version.id },
                  t("removeFailed")
                )
              }}
            >
              {t("removeConfirm")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  )
}
