"use client";

import { useActionState } from "react";
import { signUp } from "@nbe/actions/auth";
import { FormAlert, PasswordField, SelectField, SubmitButton, TextField } from "@nfe/components/ui/form-fields";
import { useI18n } from "@nfe/i18n/provider";
import type { FormState } from "@nbe/utils/form";
import { DEPARTMENTS, OFFICES, PASSWORD_MIN } from "@nbe/data/profile";

export function SignupForm() {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(signUp, {} as FormState);
  return (
    <form className="auth-form" action={action} noValidate>
      <FormAlert state={state} />
      <TextField label={t.fullName} name="full_name" autoComplete="name" placeholder={t.namePh} state={state} required />
      <TextField label={t.workEmail} name="email" type="email" autoComplete="email" placeholder={t.emailPh} state={state} required />
      <TextField label={t.jobTitleL} name="job_title" autoComplete="organization-title" state={state} required />
      <div className="form-row">
        <SelectField label={t.departmentL} name="department" state={state} placeholder={t.chooseL} options={DEPARTMENTS.map((item) => ({ id: item, label: item }))} />
        <SelectField label={t.officeL} name="office" state={state} placeholder={t.chooseL} options={OFFICES} />
      </div>
      <PasswordField label={t.password} name="password" autoComplete="new-password" state={state} hint={t.passwordHint(PASSWORD_MIN)} />
      <PasswordField label={t.confirmPassword} name="confirm" autoComplete="new-password" state={state} />
      <SubmitButton pending={pending}>{t.createAccount}</SubmitButton>
    </form>
  );
}
