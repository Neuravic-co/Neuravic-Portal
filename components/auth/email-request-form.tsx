"use client";

import { useActionState } from "react";
import { requestReset, requestVerification } from "@/actions/email";
import { FormAlert, SubmitButton, TextField } from "@/components/ui/form-fields";
import { useI18n } from "@/lib/i18n/client";
import type { FormState } from "@/lib/form";

const ACTIONS = { reset: requestReset, verify: requestVerification } as const;

/** One email box and a button, used to ask for a password reset link or a new confirmation link. */
export function EmailRequestForm({ kind }: { kind: keyof typeof ACTIONS }) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(ACTIONS[kind], {} as FormState);
  return (
    <form className="auth-form" action={action} noValidate>
      <FormAlert state={state} />
      <TextField label={t.workEmail} name="email" type="email" autoComplete="email" placeholder={t.emailPh} state={state} required />
      <SubmitButton pending={pending}>{kind === "reset" ? t.sendResetLink : t.sendConfirmLink}</SubmitButton>
    </form>
  );
}
