import { CalendarHeader } from "@nfe/components/calendar/calendar-header";
import { LeaveForm } from "@nfe/components/calendar/leave-form";
import { LeaveRow } from "@nfe/components/calendar/leave-row";
import { canManage } from "@nbe/auth/roles";
import { requireUser } from "@nbe/auth/session";
import { addDays, todayIso } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { LEAVE_ALLOWANCE, LEAVE_COLOR, LEAVE_PAID, LEAVE_TYPES, nextFreeDay, takenDays, usedByType, type LeaveType } from "@nbe/rules/leave-rules";
import { listLeaves, listPendingFor } from "@nbe/services/leaves";

export const metadata = { title: "Leaves" };

export default async function LeavesPage({ searchParams }: { searchParams: Promise<{ sent?: string; start?: string }> }) {
  const user = await requireUser();
  const { t, num } = await getI18n();
  const { sent, start } = await searchParams;

  const mine = await listLeaves(user.id);
  const used = usedByType(mine);
  const taken = takenDays(mine);
  const review = await listPendingFor(user);
  const sentType = LEAVE_TYPES.find((type) => type === sent);
  const firstDay = start && /^\d{4}-\d{2}-\d{2}$/.test(start) ? start : nextFreeDay(addDays(todayIso(), 1), taken);

  const pay = (type: LeaveType) => (LEAVE_PAID[type] === false ? t.unpaidL : LEAVE_PAID[type] ? t.paidL : t.fullPayL);

  return (
    <div className="col gap-24">
      <CalendarHeader current="leaves" message={sentType ? t.leaveSent(t.leaveName[sentType]) : undefined} />

      <div className="grid grid--3 gap-14 balances">
        {LEAVE_TYPES.map((type) => {
          const cap = LEAVE_ALLOWANCE[type];
          const left = Math.max(0, cap - used[type]);
          return (
            <div key={type} className="tcard balance">
              <div className="balance__head">
                <span className="balance__label">
                  <span className="swatch" style={{ background: LEAVE_COLOR[type] }} />
                  {t.leaveName[type]}
                </span>
                <span className="muted fs-12">{pay(type)}</span>
              </div>
              <div className="balance__figure">
                <span>{num(cap > 0 ? left : used[type])}</span>
                <span className="muted fs-13">{cap > 0 ? `${t.leftOf} ${num(cap)} ${t.daysWord}` : t.daysUsedL}</span>
              </div>
              <div className="bar bar--thin">
                <span style={{ width: `${cap > 0 ? Math.round((left / cap) * 100) : 0}%`, background: LEAVE_COLOR[type] }} />
              </div>
              <span className="muted fs-13">{cap > 0 ? t.usedN(num(used[type])) : t.noLimitL}</span>
            </div>
          );
        })}
      </div>

      <div className="row-wrap row-wrap--start">
        <section className="tcard tcard--spacious leave-form">
          <div className="col gap-4">
            <h2 className="h2">{t.leaveTitle}</h2>
            <p className="muted fs-14">{t.leaveFormSub}</p>
          </div>
          <LeaveForm key={firstDay} taken={[...taken]} used={used} start={firstDay} autoApproved={canManage(user.role)} />
        </section>
        <section className="tcard tcard--spacious gap-12 my-leaves">
          <div className="cal-selected__head">
            <h2 className="h2">{t.myLeavesT}</h2>
            <span className="muted fs-13">{t.reqN(num(mine.length))}</span>
          </div>
          {mine.length === 0 && review.length === 0 ? <p className="empty">{t.noReqT}</p> : null}
          <div className="col">
            {review.map((request) => (
              <LeaveRow key={request.id} request={request} review />
            ))}
            {mine.toReversed().map((request) => (
              <LeaveRow key={request.id} request={request} />
            ))}
          </div>
        </section>
      </div>

      <section className="tcard tcard--spacious gap-6">
        <h2 className="h2 policy__title">{t.policyT}</h2>
        <div className="trow thead policy__row">
          <span>{t.polType}</span>
          <span>{t.polDays}</span>
          <span>{t.polPay}</span>
          <span>{t.polNotice}</span>
          <span>{t.polApproval}</span>
        </div>
        {LEAVE_TYPES.map((type) => (
          <div key={type} className="trow policy__row">
            <span className="balance__label">
              <span className="swatch" style={{ background: LEAVE_COLOR[type] }} />
              {t.leaveName[type]}
            </span>
            <span>{LEAVE_ALLOWANCE[type] > 0 ? `${num(LEAVE_ALLOWANCE[type])} ${t.daysWord}` : t.noLimitL}</span>
            <span>{LEAVE_PAID[type] === false ? t.unpaidL : t.paidL}</span>
            <span className="muted">{t.notice[type]}</span>
            <span className="muted">{t.approval[type]}</span>
          </div>
        ))}
      </section>
    </div>
  );
}
