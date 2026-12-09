"use client";

import { useActionState } from "react";
import { verifyEmail } from "@nbe/actions/email";
import { FormAlert, SubmitButton } from "@nfe/components/ui/form-fields";
import { useI18n } from "@nfe/i18n/provider";
import type { FormState } from "@nbe/utils/form";

export function VerifyForm({ token }: { token: string }) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(verifyEmail, {} as FormState);
  return (
    <form className="auth-form" action={action}>
      <FormAlert state={state} />
      <input type="hidden" name="token" value={token} />
      <SubmitButton pending={pending}>{t.confirmEmail}</SubmitButton>
    </form>
  );
}
