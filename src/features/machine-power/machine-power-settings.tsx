import { useTranslation } from "react-i18next"
import { useForm } from "@tanstack/react-form"
import { OptionSelect } from "@/components/option-select"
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

function MachinePowerForm({
  configuration,
  busy,
}: {
  configuration: Configuration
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
    onSubmit: async ({ value, formApi }) => {
      try {
        const saved = await configure.mutateAsync({
          address: value.address,
          token: value.token.trim() || null,
          outletId: value.outletId,
        })
        list.reset()
        formApi.reset({
          address: saved.configuration?.address ?? value.address,
          token: "",
          outletId: value.outletId,
        })
      } catch {
        // Shown below, as `configure.error`.
      }
    },
  })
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
              onClick={() =>
                forget.mutate(undefined, {
                  onSuccess: () => {
                    changed()
                    form.reset({ address: "", token: "", outletId: "" })
                  },
                })
              }
            >
              {t("power.remove")}
            </Button>
          )}
        </Field>
      </FieldGroup>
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
      busy={power.step !== null}
    />
  )
}
