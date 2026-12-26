"use client";

import { useActionState, useMemo, useState } from "react";
import { requestLeave } from "@nbe/actions/leaves";
import { FormAlert } from "@nfe/components/ui/form-fields";
import { shortDate } from "@nbe/utils/format";
import { useI18n } from "@nfe/i18n/provider";
import { LEAVE_PARTS, LEAVE_TYPES, MAX_LEAVE_DAYS, planLeave, type LeavePart, type LeaveType } from "@nbe/rules/leave-rules";
import type { FormState } from "@nbe/utils/form";

/** "Take time off": previews the working days a request takes before it is sent. The server checks it again. */
export function LeaveForm({ taken, used, start, autoApproved }: { taken: string[]; used: Record<LeaveType, number>; start: string; autoApproved: boolean }) {
  const { t, num, locale } = useI18n();
  const [state, action, pending] = useActionState(requestLeave, {} as FormState);
  const v = state.values ?? {};
  const [type, setType] = useState<LeaveType>((v.type as LeaveType) || "annual");
  const [part, setPart] = useState<LeavePart>((v.part as LeavePart) || "full");
  const [from, setFrom] = useState(v.start || start);
  const [count, setCount] = useState(Number(v.count) || 1);

  const takenSet = useMemo(() => new Set(taken), [taken]);
  const plan = planLeave({ type, part, start: from, count }, takenSet, used[type]);
  const problem = { weekend: t.weekendNo, holiday: t.holidayNo, taken: t.alreadyOff, missing: t.pickStart }[plan.problem ?? "missing"];
  const amount = plan.amount === 0.5 ? t.halfDay : plan.amount === 1 ? t.oneDay : `${num(plan.amount)} ${t.daysWord}`;
  const blocked = Boolean(plan.problem) || plan.over || pending;
  const partLabel: Record<LeavePart, string> = { full: t.fullDay, am: t.halfAm, pm: t.halfPm };

  return (
    <form action={action} className="col gap-16">
      <div className="grid grid--2 gap-14">
        <label className="lbl">
          {t.leaveTypeL}
          <select name="type" className="fld" value={type} onChange={(e) => setType(e.target.value as LeaveType)}>
            {LEAVE_TYPES.map((id) => (
              <option key={id} value={id}>
                {t.leaveName[id]}
              </option>
            ))}
          </select>
        </label>
        <label className="lbl">
          {t.startDateL}
          <input type="date" name="start" className="fld" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
      </div>
      <div className="row-wrap gap-14 leave-form__duration">
        <div className="col gap-6">
          <span className="field-title">{t.durationL}</span>
          <input type="hidden" name="part" value={part} />
          <div className="seg seg-sm" role="group" aria-label={t.durationL}>
            {LEAVE_PARTS.map((id) => (
              <button key={id} type="button" aria-pressed={part === id} onClick={() => setPart(id)}>
                {partLabel[id]}
              </button>
            ))}
          </div>
        </div>
        {part === "full" ? (
          <label className="lbl leave-form__count">
            {t.howMany}
            <input type="number" name="count" min={1} max={MAX_LEAVE_DAYS} className="fld" value={count} onChange={(e) => setCount(Number(e.target.value))} />
          </label>
        ) : null}
      </div>
      <label className="lbl">
        {t.noteL}
        <textarea name="note" rows={2} className="fld" placeholder={t.notePh} defaultValue={v.note} maxLength={500} />
      </label>
      {plan.problem ? (
        <div className="notice notice--warn notice--sm notice--plain">{problem}</div>
      ) : (
        <div className="callout">{t.planText(amount, shortDate(plan.days[0], locale), shortDate(plan.days.at(-1), locale))}</div>
      )}
      {plan.over ? <div className="notice notice--bad notice--sm notice--plain">{t.overText(t.leaveName[type])}</div> : null}
      <FormAlert state={state} />
      <div className="row-wrap gap-12 leave-form__submit">
        <button type="submit" className="btn" disabled={blocked}>
          {t.requestBtn}
        </button>
        <span className="muted fs-13">{autoApproved ? t.autoApproved : t.goesToManager}</span>
      </div>
    </form>
  );
}
