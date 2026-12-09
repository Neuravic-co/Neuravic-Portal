"use client";

import { useActionState } from "react";
import { requestEquipment } from "@/actions/pims";
import { useI18n } from "@/lib/i18n/client";
import type { FormState } from "@/lib/form";

/** "Request equipment": opens a hardware ticket with IT and confirms it below the buttons. */
export function RequestEquipment({ children }: { children: React.ReactNode }) {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(requestEquipment, {} as FormState);
  return (
    <>
      <form action={action} className="equipment-actions">
        {children}
        <button type="submit" className="btn" disabled={pending}>
          {t.requestEqBtn}
        </button>
      </form>
      {state.success ? <p className="notice notice--ok equipment-sent">✓ {state.success}</p> : null}
    </>
  );
}
