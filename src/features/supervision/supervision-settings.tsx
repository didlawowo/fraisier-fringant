import { useForm } from "@tanstack/react-form"
import { useTranslation } from "react-i18next"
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
import { AccessTokenSchema } from "@/platform/contract/machine-power"
import { reportAddress } from "@/platform/contract/supervision"
import type { SupervisionSnapshot } from "@/platform/contract/supervision"
import {
  useConfigureSupervision,
  useForgetSupervision,
  useSupervision,
} from "@/platform/supervision"

function SupervisionForm({
  configuration,
}: Pick<SupervisionSnapshot, "configuration">) {
  const { t } = useTranslation("settings")
  const configure = useConfigureSupervision()
  const forget = useForgetSupervision()
  const pending = configure.isPending || forget.isPending
  const form = useForm({
    defaultValues: { address: configuration?.address ?? "", token: "" },
    onSubmit: async ({ value }) => {
      try {
        const saved = await configure.mutateAsync({
          address: value.address,
          token: value.token.trim() || null,
        })
        form.reset({
          address: saved.configuration?.address ?? value.address,
          token: "",
        })
      } catch {
        // Shown below, as `configure.error`.
      }
    },
  })
  const changed = () => configure.reset()
  const error = configure.error ?? forget.error
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        void form.handleSubmit()
      }}
    >
      <FieldGroup>
        <FieldDescription>{t("supervision.intro")}</FieldDescription>
        <form.Field
          name="address"
          validators={{
            onBlur: ({ value }) =>
              value && !reportAddress(value)
                ? t("supervision.addressInvalid")
                : undefined,
          }}
          listeners={{ onChange: changed }}
        >
          {(field) => (
            <Field>
              <FieldLabel htmlFor="supervision-address">
                {t("supervision.address")}
              </FieldLabel>
              <Input
                id="supervision-address"
                spellCheck={false}
                placeholder={t("supervision.addressPlaceholder")}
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
              <FieldLabel htmlFor="supervision-token">
                {t("supervision.token")}
              </FieldLabel>
              <Input
                id="supervision-token"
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
              <FieldDescription>{t("supervision.tokenHint")}</FieldDescription>
              {field.state.meta.errors.length > 0 && (
                <FieldError>{field.state.meta.errors[0]}</FieldError>
              )}
            </Field>
          )}
        </form.Field>
        {error && <FieldError>{shownText(error.message)}</FieldError>}
        {configure.isSuccess && (
          <FieldDescription role="status">
            {t("supervision.saved")}
          </FieldDescription>
        )}
        {configuration?.token === "session" && (
          <FieldError>{t("power.tokenSession")}</FieldError>
        )}
        {configuration?.token === "missing" && (
          <FieldError>{t("power.tokenMissing")}</FieldError>
        )}
        <Field orientation="horizontal">
          <form.Subscribe
            selector={({ values }) =>
              reportAddress(values.address) !== null &&
              (values.token.trim()
                ? AccessTokenSchema.safeParse(values.token.trim()).success
                : configuration !== null && configuration.token !== "missing")
            }
          >
            {(ready) => (
              <Button type="submit" disabled={pending || !ready}>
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
                    form.reset({ address: "", token: "" })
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

/** Settings › Supervision: the server that watches the machine during a job. */
export function SupervisionSettings() {
  const supervision = useSupervision()
  if (!supervision) return null
  return <SupervisionForm configuration={supervision.configuration} />
}
