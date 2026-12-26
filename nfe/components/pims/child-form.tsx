"use client";

import { useActionState } from "react";
import { addChildRecord } from "@nbe/actions/pims";
import { FormAlert } from "@nfe/components/ui/form-fields";
import { useI18n } from "@nfe/i18n/provider";
import type { FormState } from "@nbe/utils/form";

export function ChildForm() {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(addChildRecord, {} as FormState);
  return (
    <form action={action} className="col gap-12">
      <div className="inline-form">
        <label className="lbl">
          {t.childNameL}
          <input name="name" className="fld" defaultValue={state.values?.name} key={state.values?.name ?? state.success} required />
        </label>
        <label className="lbl">
          {t.dobL}
          <input name="dob" type="date" className="fld" defaultValue={state.values?.dob} key={state.values?.dob ?? state.success} required />
        </label>
        <button type="submit" className="btn" disabled={pending}>
          {t.addChildBtn}
        </button>
      </div>
      <FormAlert state={state} />
    </form>
  );
}
