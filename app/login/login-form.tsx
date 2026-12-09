"use client";

import { useActionState } from "react";
import { signIn } from "@/actions/auth";
import { FormAlert, PasswordField, SubmitButton, TextField } from "@/components/ui/form-fields";
import { useI18n } from "@/lib/i18n/client";
import type { FormState } from "@/lib/form";

export function LoginForm() {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(signIn, {} as FormState);
  return (
    <form className="auth-form" action={action} noValidate>
      <FormAlert state={state} />
      <TextField label={t.workEmail} name="email" type="email" autoComplete="email" placeholder={t.emailPh} state={state} required />
      <PasswordField label={t.password} name="password" autoComplete="current-password" state={state} />
      <SubmitButton pending={pending}>{t.signIn}</SubmitButton>
    </form>
  );
}
