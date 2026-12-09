"use client";

import { useActionState } from "react";
import { changePassword } from "@/actions/profile";
import { FormAlert, PasswordField, SubmitButton } from "@/components/ui/form-fields";
import { useI18n } from "@/lib/i18n/client";
import type { FormState } from "@/lib/form";

export function PasswordForm() {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(changePassword, {} as FormState);
  return (
    <form action={action} className="col gap-12 password-form" noValidate>
      <strong>{t.changePw}</strong>
      <FormAlert state={state} />
      <PasswordField label={t.curPw} name="current" autoComplete="current-password" state={state} />
      <PasswordField label={t.newPw} name="password" autoComplete="new-password" state={state} hint={t.newPwPh} />
      <PasswordField label={t.confirmPw} name="confirm" autoComplete="new-password" state={state} />
      <SubmitButton pending={pending}>{t.updatePw}</SubmitButton>
    </form>
  );
}
