import { useEffect, useId, useState } from "react"
import { useTranslation } from "react-i18next"
import { toast } from "@/components/ui/toast"
import { cn } from "cn"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { TEXT_LIMIT } from "@/domain/primitives"
import type { Result } from "@/domain/primitives"
import { shownText } from "@/i18n/renderer"

/**
 * A name that saves on blur or Enter, when it changed, and restores it on Escape. A name
 * refused by `onRename` is reported and restored; one line, its label is "Name" unless the
 * caller says otherwise, visually hidden where the surrounding row already identifies it.
 */
export function NameField({
  name,
  placeholder,
  label,
  hideLabel = false,
  maxLength = TEXT_LIMIT,
  onRename,
}: {
  name: string
  /** What shows in place of an empty name. */
  placeholder?: string
  label?: string
  hideLabel?: boolean
  /** The longest name the caller keeps; TEXT_LIMIT unless it says otherwise. */
  maxLength?: number
  onRename: (name: string) => Result<unknown>
}) {
  const { t } = useTranslation("common")
  const shownLabel = label ?? t("name")
  const id = useId()
  // A default name shows in the page's language; it is saved only once it is changed.
  const shownName = shownText(name)
  const [value, setValue] = useState(shownName)
  useEffect(() => setValue(shownName), [shownName])
  return (
    <Field>
      <FieldLabel htmlFor={`${id}-name`} className={cn(hideLabel && "sr-only")}>
        {shownLabel}
      </FieldLabel>
      <Input
        id={`${id}-name`}
        value={value}
        placeholder={placeholder && shownText(placeholder)}
        maxLength={maxLength}
        onChange={(event) => setValue(event.target.value)}
        onBlur={() => {
          if (value.trim() === shownName) return
          const result = onRename(value)
          if (!result.ok) {
            toast.error(result.error)
            setValue(shownName)
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur()
          if (event.key === "Escape") setValue(shownName)
        }}
      />
    </Field>
  )
}
