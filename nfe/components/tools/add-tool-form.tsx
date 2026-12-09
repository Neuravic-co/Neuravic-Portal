"use client";

import { useActionState } from "react";
import { addToolAction } from "@nbe/actions/tools";
import { FormAlert } from "@nfe/components/ui/form-fields";
import { useI18n } from "@nfe/i18n/provider";
import type { FormState } from "@nbe/utils/form";

export function AddToolForm() {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(addToolAction, {} as FormState);
  const v = state.values ?? {};
  // A successful add clears the form by remounting it.
  return (
    <form key={state.success} action={action} className="col gap-18">
      <FormAlert state={state} />
      <div className="grid grid--3 gap-14 add-tool">
        <label className="lbl">
          {t.toolNameL}
          <input name="name" className="fld" placeholder={t.toolNamePh} defaultValue={v.name} required />
        </label>
        <label className="lbl">
          {t.toolCatL}
          <input name="category" className="fld" placeholder={t.toolCatPh} defaultValue={v.category} />
        </label>
        <label className="lbl">
          {t.toolUrlL}
          <input name="url" type="url" className="fld" placeholder="https://" defaultValue={v.url} />
        </label>
        <label className="lbl">
          {t.toolTypeL}
          <select name="kind" className="fld" defaultValue={v.kind ?? "open"}>
            <option value="open">{t.kindOpen}</option>
            <option value="paid">{t.kindPaid}</option>
          </select>
        </label>
        <label className="lbl">
          {t.toolGroupL}
          <select name="group" className="fld" defaultValue={v.group ?? "ai"}>
            <option value="ai">{t.groupAi}</option>
            <option value="other">{t.groupOther}</option>
          </select>
        </label>
        <label className="lbl">
          {t.toolLicL}
          <input name="licence" className="fld" placeholder={t.toolLicPh} defaultValue={v.licence} />
        </label>
      </div>
      <div className="chip-row gap-12">
        <button type="submit" className="btn" disabled={pending}>
          {t.addToolBtn}
        </button>
        <span className="muted fs-13">{t.addToolHint}</span>
      </div>
    </form>
  );
}
