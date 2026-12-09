"use client";

import { useActionState, useState } from "react";
import { sendTicket } from "@nbe/actions/support";
import { FormAlert } from "@nfe/components/ui/form-fields";
import { useI18n } from "@nfe/i18n/provider";
import type { FormState } from "@nbe/utils/form";
import type { TicketCategory, TicketPriority } from "@nbe/services/tickets";

const CATEGORIES: TicketCategory[] = ["access", "hardware", "software", "network", "security", "other"];
const PRIORITIES: TicketPriority[] = ["low", "normal", "urgent"];

export function TicketForm() {
  const { t } = useI18n();
  const [state, action, pending] = useActionState(sendTicket, {} as FormState);
  const [priority, setPriority] = useState<TicketPriority>("normal");
  const v = state.values ?? {};
  return (
    <form key={state.success} action={action} className="col gap-16">
      <div className="grid grid--2 gap-14">
        <label className="lbl">
          {t.ticketCatL}
          <select name="category" className="fld" defaultValue={v.category ?? "access"}>
            {CATEGORIES.map((id) => (
              <option key={id} value={id}>
                {t.tkCats[id]}
              </option>
            ))}
          </select>
        </label>
        <div className="col gap-6">
          <span className="field-title">{t.priorityL}</span>
          <input type="hidden" name="priority" value={priority} />
          <div className="seg seg-sm" role="group" aria-label={t.priorityL}>
            {PRIORITIES.map((id) => (
              <button key={id} type="button" aria-pressed={priority === id} onClick={() => setPriority(id)}>
                {t.prio[id]}
              </button>
            ))}
          </div>
        </div>
      </div>
      <label className="lbl">
        {t.subjectL}
        <input name="subject" className="fld" placeholder={t.subjectPh} defaultValue={v.subject} maxLength={120} />
      </label>
      <label className="lbl">
        {t.detailsL}
        <textarea name="details" rows={3} className="fld" placeholder={t.detailsPh} defaultValue={v.details} maxLength={2000} />
      </label>
      <FormAlert state={state} />
      <div>
        <button type="submit" className="btn" disabled={pending}>
          {t.sendTicket}
        </button>
      </div>
    </form>
  );
}
