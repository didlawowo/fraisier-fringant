import { useState } from "react"
import { useTranslation } from "react-i18next"
import { useForm } from "@tanstack/react-form"
import { OptionSelect } from "@/components/option-select"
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
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { shownText } from "@/i18n/renderer"
import {
  AccessTokenSchema,
  serverOrigin,
} from "@/platform/contract/machine-power"
import type {
  MachinePowerSnapshot,
  Outlet,
} from "@/platform/contract/machine-power"
import {
  useConfigureMachinePower,
  useForgetMachinePower,
  useListOutlets,
  useMachinePower,
} from "@/platform/machine-power"

type Configuration = MachinePowerSnapshot["configuration"]

/** The outlets the server listed; before that, the one already chosen. */
function outletChoices(
  listed: readonly Outlet[] | undefined,
  configuration: Configuration
) {
  if (listed) return listed.map(({ id, name }) => ({ id, name }))
  if (!configuration) return []
  return [{ id: configuration.outletId, name: configuration.outletName }]
}

/** Asks before the warning of a restart that left the machine off goes with its outlet. */
function GiveUpLeftOff({
  kind,
  onConfirm,
  onClose,
}: {
  kind: "remove" | "replace"
  onConfirm: () => void
  onClose: () => void
}) {
  const { t } = useTranslation("settings")
  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{t("power.giveUp.title")}</AlertDialogTitle>
          <AlertDialogDescription>
            {t("power.giveUp.body")}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("power.giveUp.cancel")}</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={() => {
              onClose()
              onConfirm()
            }}
          >
            {t(`power.giveUp.${kind}`)}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

function MachinePowerForm({
  configuration,
  leftOff,
  busy,
}: {
  configuration: Configuration
  /** Whether a restart may have left the machine off, which the app warns about. */
  leftOff: boolean
  busy: boolean
}) {
  const { t } = useTranslation("settings")
  const list = useListOutlets()
  const configure = useConfigureMachinePower()
  const forget = useForgetMachinePower()
  const pending =
    busy || list.isPending || configure.isPending || forget.isPending
  const form = useForm({
    defaultValues: {
      address: configuration?.address ?? "",
      token: "",
      outletId: configuration?.outletId ?? "",
    },
    onSubmit: async ({ value }) => {
      const sameOutlet =
        configuration !== null &&
        serverOrigin(value.address) === configuration.address &&
        value.outletId === configuration.outletId
      if (leftOff && !sameOutlet) setGivingUp("replace")
      else await save(false)
    },
  })
  const [givingUp, setGivingUp] = useState<"remove" | "replace" | null>(null)
  const save = async (acceptLeftOff: boolean) => {
    const { address, token, outletId } = form.state.values
    try {
      const saved = await configure.mutateAsync({
        address,
        token: token.trim() || null,
        outletId,
        acceptLeftOff,
      })
      list.reset()
      form.reset({
        address: saved.configuration?.address ?? address,
        token: "",
        outletId,
      })
    } catch {
      // Shown below, as `configure.error`.
    }
  }
  const remove = (acceptLeftOff: boolean) =>
    forget.mutate(
      { acceptLeftOff },
      {
        onSuccess: () => {
          changed()
          form.reset({ address: "", token: "", outletId: "" })
        },
      }
    )
  /** What was read or saved no longer matches the fields. */
  const changed = () => {
    list.reset()
    configure.reset()
  }
  const read = async () => {
    const { address, token, outletId } = form.state.values
    configure.reset()
    try {
      const outlets = await list.mutateAsync({
        address,
        token: token.trim() || null,
      })
      if (!outlets.some(({ id }) => id === outletId))
        form.setFieldValue("outletId", "")
    } catch {
      // Shown below, as `list.error`.
    }
  }
  const error = list.error ?? configure.error ?? forget.error
  const choices = outletChoices(list.data, configuration)
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <FieldGroup>
        <FieldDescription>{t("power.intro")}</FieldDescription>
        <form.Field
          name="address"
          validators={{
            onBlur: ({ value }) =>
              value && !serverOrigin(value)
                ? t("power.addressInvalid")
                : undefined,
          }}
          listeners={{ onChange: changed }}
        >
          {(field) => (
            <Field>
              <FieldLabel htmlFor="power-address">
                {t("power.address")}
              </FieldLabel>
              <Input
                id="power-address"
                spellCheck={false}
                placeholder={t("power.addressPlaceholder")}
                value={field.state.value}
                disabled={pending}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
              {field.state.meta.errors.length > 0 && (
                <FieldError>{field.state.meta.errors[0]}</FieldError>
              )}
            </Field>
          )}
        </form.Field>
        <form.Field
          name="token"
          validators={{
            onBlur: ({ value }) =>
              value.trim() && !AccessTokenSchema.safeParse(value.trim()).success
                ? t("power.tokenInvalid")
                : undefined,
          }}
          listeners={{ onChange: changed }}
        >
          {(field) => (
            <Field>
              <FieldLabel htmlFor="power-token">{t("power.token")}</FieldLabel>
              <Input
                id="power-token"
                type="password"
                autoComplete="off"
                placeholder={
                  configuration?.token === "kept"
                    ? t("power.tokenKept")
                    : undefined
                }
                value={field.state.value}
                disabled={pending}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
              <FieldDescription>{t("power.tokenHint")}</FieldDescription>
              {field.state.meta.errors.length > 0 && (
                <FieldError>{field.state.meta.errors[0]}</FieldError>
              )}
            </Field>
          )}
        </form.Field>
        <form.Subscribe
          selector={({ values }) =>
            serverOrigin(values.address) !== null &&
            (values.token.trim()
              ? AccessTokenSchema.safeParse(values.token.trim()).success
              : configuration !== null && configuration.token !== "missing")
          }
        >
          {(ready) => (
            <Field>
              <Button
                type="button"
                variant="outline"
                disabled={pending || !ready}
                onClick={() => void read()}
              >
                {list.isPending ? t("power.testing") : t("power.test")}
              </Button>
              {list.data && (
                <FieldDescription role="status">
                  {t("power.found", { count: list.data.length })}
                </FieldDescription>
              )}
            </Field>
          )}
        </form.Subscribe>
        {choices.length > 0 && (
          <form.Field name="outletId">
            {(field) => (
              <Field>
                <FieldLabel htmlFor="power-outlet">
                  {t("power.outlet")}
                </FieldLabel>
                <OptionSelect
                  id="power-outlet"
                  disabled={pending}
                  options={[
                    {
                      value: "",
                      label: t("power.chooseOutlet"),
                      disabled: true,
                    },
                    ...choices.map(({ id, name }) => ({
                      value: id,
                      label: `${name} (${id})`,
                    })),
                  ]}
                  value={field.state.value}
                  onValueChange={field.handleChange}
                />
                <FieldDescription>{t("power.outletHint")}</FieldDescription>
              </Field>
            )}
          </form.Field>
        )}
        {error && <FieldError>{shownText(error.message)}</FieldError>}
        {configure.isSuccess && (
          <FieldDescription role="status">{t("power.saved")}</FieldDescription>
        )}
        {configuration?.token === "session" && (
          <FieldError>{t("power.tokenSession")}</FieldError>
        )}
        {configuration?.token === "missing" && (
          <FieldError>{t("power.tokenMissing")}</FieldError>
        )}
        <Field orientation="horizontal">
          <form.Subscribe selector={({ values }) => values.outletId !== ""}>
            {(chosen) => (
              <Button type="submit" disabled={pending || !chosen}>
                {configure.isPending ? t("power.saving") : t("power.save")}
              </Button>
            )}
          </form.Subscribe>
          {configuration && (
            <Button
              type="button"
              variant="ghost"
              disabled={pending}
              onClick={() => (leftOff ? setGivingUp("remove") : remove(false))}
            >
              {t("power.remove")}
            </Button>
          )}
        </Field>
      </FieldGroup>
      {givingUp && (
        <GiveUpLeftOff
          kind={givingUp}
          onClose={() => setGivingUp(null)}
          onConfirm={() => {
            if (givingUp === "remove") remove(true)
            else void save(true)
          }}
        />
      )}
    </form>
  )
}

/** Settings › Power: the server and the outlet the machine is plugged into. */
export function MachinePowerSettings() {
  const power = useMachinePower()
  if (!power) return null
  return (
    <MachinePowerForm
      configuration={power.configuration}
      leftOff={power.leftOff !== null}
      busy={power.step !== null}
    />
  )
}
