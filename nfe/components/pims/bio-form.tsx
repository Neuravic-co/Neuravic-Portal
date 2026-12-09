"use client";

import { useActionState } from "react";
import { saveBio } from "@nbe/actions/profile";
import { useI18n } from "@nfe/i18n/provider";
import type { FormState } from "@nbe/utils/form";

export function BioForm({ bio }: { bio: string }) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(saveBio, {} as FormState);
  return (
    <form action={action} className="col gap-12">
      <textarea name="bio" rows={3} maxLength={600} className="fld bio" aria-label={t.bioTitle} placeholder={t.bioPh} defaultValue={state.values?.bio ?? bio} />
      <div className="chip-row gap-12">
        <button type="submit" className="btn" disabled={pending}>
          {t.save}
        </button>
        {state.success ? <span className="saved">✓ {state.success}</span> : null}
      </div>
    </form>
  );
}
