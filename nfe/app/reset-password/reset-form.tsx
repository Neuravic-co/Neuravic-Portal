"use client";

import { useActionState } from "react";
import { resetPassword } from "@nbe/actions/email";
import { FormAlert, PasswordField, SubmitButton } from "@nfe/components/ui/form-fields";
import { useI18n } from "@nfe/i18n/provider";
import type { FormState } from "@nbe/utils/form";
import { PASSWORD_MIN } from "@nbe/data/profile";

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
