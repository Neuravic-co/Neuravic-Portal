import { CalendarHeader } from "@nfe/components/calendar/calendar-header";
import { LeaveRow } from "@nfe/components/calendar/leave-row";
import { SickForm } from "@nfe/components/calendar/sick-form";
import { ProgressRing } from "@nfe/components/ui/progress-ring";
import { requireUser } from "@nbe/auth/session";
import { addDays, todayIso } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { LEAVE_ALLOWANCE, nextFreeDay, takenDays, usedByType } from "@nbe/rules/leave-rules";
import { listLeaves } from "@nbe/services/leaves";

export const metadata = { title: "Sick leave" };

const SICK_COLOR = "#E11D48";

export default async function SickLeavePage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const user = await requireUser();
  const { t, num } = await getI18n();
  const { sent } = await searchParams;

  const mine = await listLeaves(user.id);
  const sick = mine.filter((request) => request.type === "sick");
  const taken = takenDays(mine);
  const cap = LEAVE_ALLOWANCE.sick;
  const used = usedByType(mine).sick;
  const left = Math.max(0, cap - used);
  const pending = sick.filter((request) => request.status === "pending").reduce((sum, request) => sum + request.amount, 0);
  const firstDay = nextFreeDay(addDays(todayIso(), 1), taken);
  const notify = [
    { initials: "LM", name: t.yourManager, role: t.callBefore },
    { initials: "HR", name: t.hrTeam, role: "hr@neuravic.com" },
  ];

  return (
    <div className="col gap-24">
      <CalendarHeader current="sick" message={sent === "sick" ? t.sickSent : undefined} />

      <div className="row-wrap row-wrap--stretch">
        <section className="tcard tcard--spacious sick-balance">
          <span className="eyebrow">{t.sickBalT}</span>
          <div className="sick-balance__body">
            <ProgressRing size={120} fraction={left / cap} color={SICK_COLOR}>
              <span className="sick-balance__left">
                <strong>{num(left)}</strong>
                <span className="muted">{t.daysLeftL}</span>
              </span>
            </ProgressRing>
            <div className="col gap-8 grow">
              <div className="kv">
                <span>{t.yearlyL}</span>
                <strong>
                  {num(cap)} {t.daysWord}
                </strong>
              </div>
              <div className="kv">
                <span>{t.usedL}</span>
                <strong>{num(used)}</strong>
              </div>
              <div className="kv kv--last">
                <span>{t.pendingL}</span>
                <strong>{num(pending)}</strong>
              </div>
            </div>
          </div>
        </section>
        <section className="tcard tcard--spacious gap-10 sick-rules">
          <span className="eyebrow">{t.sickPolicyT}</span>
          {t.sickRules.map((rule) => (
            <div key={rule} className="step">
              <span className="step__mark sick-rules__mark">✓</span>
              <span>{rule}</span>
            </div>
          ))}
        </section>
      </div>

      <div className="row-wrap row-wrap--start">
        <section className="tcard tcard--spacious sick-report">
          <div className="col gap-4">
            <h2 className="h2">{t.reportSickT}</h2>
            <p className="muted fs-14">{t.reportSickSub}</p>
          </div>
          <SickForm key={firstDay} taken={[...taken]} used={used} start={firstDay} />
        </section>
        <aside className="col side-col gap-20">
          <section className="tcard tcard--roomy gap-12">
            <span className="eyebrow">{t.sickHistT}</span>
            {sick.length === 0 ? <p className="muted fs-14">{t.noSickT}</p> : null}
            <div className="col">
              {sick.toReversed().map((request) => (
                <LeaveRow key={request.id} request={request} showCertificate />
              ))}
            </div>
          </section>
          <section className="tcard tcard--roomy gap-12">
            <span className="eyebrow">{t.whoNotifyT}</span>
            {notify.map((person) => (
              <div key={person.initials} className="notify">
                <span className="notify__avatar">{person.initials}</span>
                <span className="grow">
                  <strong className="notify__name">{person.name}</strong>
                  <span className="muted fs-12">{person.role}</span>
                </span>
              </div>
            ))}
          </section>
        </aside>
      </div>
    </div>
  );
}
