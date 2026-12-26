"use client";

import { useActionState, useRef } from "react";
import { uploadFamilyDocument } from "@nbe/actions/pims";
import { useI18n } from "@nfe/i18n/provider";
import type { FormState } from "@nbe/utils/form";

/** An "Upload" button that sends the chosen certificate as soon as a file is picked. */
export function DocumentUpload({ kind, label, uploaded }: { kind: "marriage" | "birth"; label: string; uploaded?: string }) {
  const { t } = useI18n();
  const form = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState(uploadFamilyDocument, {} as FormState);
  return (
    <form ref={form} action={action} className="line-item">
      <input type="hidden" name="kind" value={kind} />
      <span className="line-item__text">
        <strong>{label}</strong>
        {uploaded ? <span className="muted fs-12">{uploaded}</span> : null}
        {state.error ? <span className="field-error">{state.error}</span> : null}
      </span>
      <label className="btn-2 btn--row" aria-busy={pending}>
        {t.docUpload}
        <input type="file" name="file" accept=".pdf,.jpg,.jpeg,.png" className="visually-hidden" onChange={() => form.current?.requestSubmit()} />
      </label>
    </form>
  );
}
