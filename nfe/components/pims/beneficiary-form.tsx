"use client";

import { useActionState } from "react";
import { addBeneficiaryRecord } from "@nbe/actions/pims";
import { FormAlert } from "@nfe/components/ui/form-fields";
import { useI18n } from "@nfe/i18n/provider";
import type { FormState } from "@nbe/utils/form";

export function BeneficiaryForm() {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(addBeneficiaryRecord, {} as FormState);
  const reset = state.success ?? "";
  return (
    <form action={action} className="col gap-10">
      <div className="beneficiary-fields">
        <label className="lbl">
          {t.benefNameL}
          <input name="name" className="fld" defaultValue={state.values?.name} key={`n${reset}`} required />
        </label>
        <label className="lbl">
          {t.relationL}
          <input name="relation" className="fld" defaultValue={state.values?.relation} key={`r${reset}`} />
        </label>
        <label className="lbl">
          {t.shareInL}
          <input name="share" type="number" min={1} max={100} className="fld" defaultValue={state.values?.share} key={`s${reset}`} required />
        </label>
      </div>
      <div>
        <button type="submit" className="btn" disabled={pending}>
          {t.addBenefBtn}
        </button>
      </div>
      <FormAlert state={state} />
    </form>
  );
}
