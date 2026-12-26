"use client";

import { useActionState, useMemo, useState } from "react";
import { reportSick } from "@nbe/actions/leaves";
import { FormAlert } from "@nfe/components/ui/form-fields";
import { shortDate } from "@nbe/utils/format";
import { useI18n } from "@nfe/i18n/provider";
import { MAX_SICK_DAYS, planLeave } from "@nbe/rules/leave-rules";
import type { FormState } from "@nbe/utils/form";

/** "Report sick leave", with the medical certificate upload. Two days or more need a certificate. */
export function SickForm({ taken, used, start }: { taken: string[]; used: number; start: string }) {
  const { t, num, locale } = useI18n();
  const [state, action, pending] = useActionState(reportSick, {} as FormState);
  const v = state.values ?? {};
  const [from, setFrom] = useState(v.start || start);
  const [count, setCount] = useState(Number(v.count) || 1);
  const [file, setFile] = useState("");

  const takenSet = useMemo(() => new Set(taken), [taken]);
  const plan = planLeave({ type: "sick", part: "full", start: from, count: Math.min(count, MAX_SICK_DAYS) }, takenSet, used);
  const problem = plan.problem
    ? { weekend: t.weekendNo, holiday: t.holidayNo, taken: t.alreadyOff, missing: t.pickStart }[plan.problem]
    : plan.over
      ? t.overText(t.leaveName.sick)
      : count > 1 && !file
        ? t.certNeeded
        : "";
  const amount = plan.days.length === 1 ? t.oneDay : `${num(plan.days.length)} ${t.daysWord}`;

  return (
    <form action={action} className="col gap-16">
      <div className="grid grid--2 gap-14">
        <label className="lbl">
          {t.firstSickDay}
          <input type="date" name="start" className="fld" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className="lbl">
          {t.howMany}
          <input type="number" name="count" min={1} max={MAX_SICK_DAYS} className="fld" value={count} onChange={(e) => setCount(Number(e.target.value))} />
        </label>
      </div>
      <div className="col gap-6">
        <span className="field-title">
          {t.certL} <span className="muted cert-hint">{count > 1 ? t.certReq : t.certOpt}</span>
        </span>
        <label className="cert-drop">
          <span className="cert-drop__icon">↑</span>
          <span className="grow">
            <strong className="cert-drop__name">{file || t.certPick}</strong>
            <span className="muted fs-12">{t.certTypes}</span>
          </span>
          <input type="file" name="certificate" accept=".pdf,.jpg,.jpeg,.png" className="visually-hidden" onChange={(e) => setFile(e.target.files?.[0]?.name ?? "")} />
        </label>
      </div>
      <label className="lbl">
        {t.noteL}
        <textarea name="note" rows={2} className="fld" placeholder={t.sickNotePh} defaultValue={v.note} maxLength={500} />
      </label>
      {problem ? (
        <div className="notice notice--bad notice--sm notice--plain">{problem}</div>
      ) : (
        <div className="callout">{t.planText(amount, shortDate(plan.days[0], locale), shortDate(plan.days.at(-1), locale))}</div>
      )}
      <FormAlert state={state} />
      <div>
        <button type="submit" className="btn btn--danger" disabled={Boolean(problem) || pending}>
          {t.reportSickBtn}
        </button>
      </div>
    </form>
  );
}
