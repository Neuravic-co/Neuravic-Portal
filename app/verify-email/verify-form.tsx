"use client";

import { useActionState } from "react";
import { verifyEmail } from "@/actions/email";
import { FormAlert, SubmitButton } from "@/components/ui/form-fields";
import { useI18n } from "@/lib/i18n/client";
import type { FormState } from "@/lib/form";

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
