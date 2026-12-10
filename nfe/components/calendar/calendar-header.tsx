import { Segmented } from "@nfe/components/ui/segmented";
import { requireUser } from "@nbe/auth/session";
import { holidaysFor, type RegionFilter } from "@nbe/rules/calendar";
import { HOLIDAYS, type Region } from "@nbe/data/holidays";
import { daysUntil, todayIso } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { LEAVE_ALLOWANCE, usedByType } from "@nbe/rules/leave-rules";
import { listLeaves } from "@nbe/services/leaves";

export type CalendarTab = "holidays" | "leaves" | "sick";

const TABS: { id: CalendarTab; href: string }[] = [
  { id: "holidays", href: "/calendar" },
  { id: "leaves", href: "/calendar/leaves" },
  { id: "sick", href: "/calendar/sick-leave" },
];

/** The band for the open tab, the Calendar tabs, and the "request sent" banner. */
export async function CalendarHeader({ current, region = "all", message }: { current: CalendarTab; region?: RegionFilter; message?: string }) {
  const { t } = await getI18n();
  const labels: Record<CalendarTab, string> = { holidays: t.ctHol, leaves: t.ctLeaves, sick: t.ctSick };
  return (
    <>
      {current === "holidays" ? <HolidaysBand region={region} /> : <LeavesBand sick={current === "sick"} />}
      <div className="center">
        <Segmented label={t.calTitle} items={TABS.map((tab) => ({ href: tab.href, label: labels[tab.id], current: tab.id === current }))} />
      </div>
      {message ? <div className="tcard tcard--row sent-banner">✓ {message}</div> : null}
    </>
  );
}

async function HolidaysBand({ region }: { region: RegionFilter }) {
  const { t, num, pick, lang } = await getI18n();
  const today = todayIso();
  const offDays = (office: Region) => HOLIDAYS.filter((h) => h.region === office || h.region === "Both").reduce((sum, h) => sum + h.days, 0);
  const next = holidaysFor(region).find((h) => h.date >= today);
  const nextDate = next ? `${Number(next.date.slice(8))} ${t.months[Number(next.date.slice(5, 7)) - 1]} ${next.date.slice(0, 4)}` : "";
  return (
    <div className="band">
      <div className="col band__title">
        <h1 className="h1">{t.calTitle}</h1>
        <p className="muted">{t.calSub}</p>
      </div>
      <div className="band__figures">
        <div className="figure figure--outlined">
          <div className="muted fs-12">{t.statHolL}</div>
          <strong>{num(holidaysFor(region).length)}</strong>
        </div>
        <div className="figure figure--outlined">
          <div className="muted fs-12">{t.statUaeL}</div>
          <strong>{num(offDays("UAE"))}</strong>
        </div>
        <div className="figure figure--outlined">
          <div className="muted fs-12">{t.statEgL}</div>
          <strong>{num(offDays("Egypt"))}</strong>
        </div>
        {next ? (
          <div className="next-holiday" lang={lang}>
            <div className="next-holiday__in">
              {t.nextHolIn} · {num(Math.max(0, daysUntil(next.date)))} {t.daysWord}
            </div>
            <div className="next-holiday__name">{pick(next.name)}</div>
            <div className="next-holiday__in">{nextDate}</div>
          </div>
        ) : null}
      </div>
    </div>
  );
}

async function LeavesBand({ sick }: { sick: boolean }) {
  const user = await requireUser();
  const { t, num } = await getI18n();
  const mine = await listLeaves(user.id);
  const used = usedByType(mine);
  const pending = mine.filter((request) => request.status === "pending");

  const figures = sick
    ? [
        { k: t.sickLeftK, v: num(Math.max(0, LEAVE_ALLOWANCE.sick - used.sick)), className: "c-rose" },
        { k: t.usedL, v: num(used.sick), className: "c-ink" },
        { k: t.pendingL, v: num(pending.filter((r) => r.type === "sick").reduce((sum, r) => sum + r.amount, 0)), className: "c-amber" },
      ]
    : [
        { k: t.annualLeftL, v: num(Math.max(0, LEAVE_ALLOWANCE.annual - used.annual)), className: "c-blue" },
        { k: t.usedYearL, v: num(Object.values(used).reduce((sum, n) => sum + n, 0)), className: "c-ink" },
        { k: t.pendingL, v: num(pending.length), className: "c-amber" },
      ];

  return (
    <div className="band">
      <div className="col band__title">
        <h1 className="h1">{sick ? t.sickT : t.leavesT}</h1>
        <p className="muted">{sick ? t.sickSub : t.leavesSub}</p>
      </div>
      <div className="band__figures">
        {figures.map((figure) => (
          <div key={figure.k} className="stat stat--narrow">
            <div className="k">{figure.k}</div>
            <div className={`v ${figure.className}`}>{figure.v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
