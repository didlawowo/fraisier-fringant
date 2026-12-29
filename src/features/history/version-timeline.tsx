import { useEffect, useMemo, useRef, useState } from "react"
import { useTranslation } from "react-i18next"
import { History, Save } from "lucide-react"
import {
  useWorkspace,
  useWorkspaceStore,
} from "@/app/workspace/workspace-context"
import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { toast } from "@/components/ui/toast"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { TEXT_LIMIT } from "@/domain/primitives"
import { currentBranch, versionBranches } from "@/domain/workspace/version-tree"
import type { ProjectVersion } from "@/domain/workspace/versions"
import { openDialog } from "@/features/shell/dialogs"

/** The longest name a version takes. */
export const NAME_LIMIT = TEXT_LIMIT

export const NO_VERSIONS: readonly ProjectVersion[] = []

/** Keeps the work as it is, under a name typed or the next version number. */
function KeepButton() {
  const { t } = useTranslation("history")
  const workspace = useWorkspaceStore()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setName("")
        setOpen(next)
      }}
    >
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <Save data-icon="inline-start" />
        {t("keep")}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64">
        <form
          className="flex flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            const result = workspace.dispatch({ type: "version.keep", name })
            if (!result.ok) {
              toast.error(t("keepFailed"), { description: result.error })
              return
            }
            setOpen(false)
          }}
        >
          <Field>
            <FieldLabel htmlFor="kept-version-name">{t("name")}</FieldLabel>
            <Input
              id="kept-version-name"
              autoFocus
              maxLength={NAME_LIMIT}
              placeholder={t("namePlaceholder")}
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </Field>
          <Button type="submit" size="sm">
            {t("keepNow")}
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  )
}

/** One line under the bed: the versions of the branch the work is on, oldest first. */
export function VersionTimeline() {
  const { t, i18n } = useTranslation("history")
  const versions = useWorkspace((state) => state.versions ?? NO_VERSIONS)
  const currentId = useWorkspace((state) => state.currentVersionId ?? null)
  const branch = useMemo(
    () => currentBranch(versionBranches(versions), currentId),
    [versions, currentId]
  )
  const line = useRef<HTMLOListElement>(null)
  useEffect(() => {
    line.current
      ?.querySelector("[aria-current]")
      ?.scrollIntoView({ block: "nearest", inline: "nearest" })
  }, [branch, currentId])
  const time = new Intl.DateTimeFormat(i18n.language, { timeStyle: "short" })
  const full = new Intl.DateTimeFormat(i18n.language, {
    dateStyle: "full",
    timeStyle: "short",
  })
  return (
    <section
      className="flex shrink-0 items-center gap-2 border-t px-3 py-2"
      aria-label={t("title")}
    >
      {branch ? (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => openDialog({ kind: "history" })}
          >
            <History data-icon="inline-start" />
            {t("title")}
          </Button>
          <ol
            ref={line}
            className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto p-1"
          >
            {branch.versions.map((version) => {
              const current = version.id === currentId
              return (
                <li key={version.id} className="shrink-0">
                  <Tooltip>
                    <TooltipTrigger
                      render={
                        <Button
                          variant={current ? "secondary" : "ghost"}
                          size="sm"
                          aria-current={current ? "step" : undefined}
                          onClick={() =>
                            openDialog({
                              kind: "history",
                              versionId: version.id,
                            })
                          }
                        />
                      }
                    >
                      <span className="max-w-40 truncate">{version.name}</span>
                      <span className="font-numeric text-muted-foreground">
                        {time.format(version.createdAt)}
                      </span>
                    </TooltipTrigger>
                    <TooltipContent>
                      {full.format(version.createdAt)}
                      {current && ` · ${t("current")}`}
                    </TooltipContent>
                  </Tooltip>
                </li>
              )
            })}
          </ol>
        </>
      ) : (
        <p className="flex-1 text-sm text-muted-foreground">{t("empty")}</p>
      )}
      <KeepButton />
    </section>
  )
}
