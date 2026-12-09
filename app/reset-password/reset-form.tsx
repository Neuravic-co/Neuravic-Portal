"use client";

import { useActionState } from "react";
import { resetPassword } from "@/actions/email";
import { FormAlert, PasswordField, SubmitButton } from "@/components/ui/form-fields";
import { useI18n } from "@/lib/i18n/client";
import type { FormState } from "@/lib/form";
import { PASSWORD_MIN } from "@/lib/data/profile";

export function ResetForm({ token }: { token: string }) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(resetPassword, {} as FormState);
  return (
    <form className="auth-form" action={action} noValidate>
      <FormAlert state={state} />
      <input type="hidden" name="token" value={token} />
      <PasswordField label={t.newPassword} name="password" autoComplete="new-password" state={state} hint={t.passwordHint(PASSWORD_MIN)} />
      <PasswordField label={t.confirmNewPassword} name="confirm" autoComplete="new-password" state={state} />
      <SubmitButton pending={pending}>{t.setNewPassword}</SubmitButton>
    </form>
  );
}
