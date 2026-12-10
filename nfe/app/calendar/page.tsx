import Link from "next/link";
import { CalendarHeader } from "@nfe/components/calendar/calendar-header";
import { HolidayRow } from "@nfe/components/calendar/holiday-row";
import { requireUser } from "@nbe/auth/session";
import { holidayDays, holidaysFor, isWeekend, REGION_COLOR, type RegionFilter } from "@nbe/rules/calendar";
import { HOLIDAY_YEAR, type Holiday } from "@nbe/data/holidays";
import { longDate, todayIso } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { listLeaves, type LeaveRequest } from "@nbe/services/leaves";

export const metadata = { title: "Calendar" };

const REGIONS: RegionFilter[] = ["all", "UAE", "Egypt"];
const pad = (n: number) => String(n).padStart(2, "0");

type View = { month: number; region: RegionFilter; day?: string };

/** Every link on the page keeps the month, office and selected day in the address, so nothing needs JavaScript. */
const viewHref = ({ month, region, day }: View) => {
  const query = new URLSearchParams({ month: String(month) });
  if (region !== "all") query.set("region", region);
  if (day) query.set("day", day);
  return `/calendar?${query}`;
};

export default async function HolidaysPage({ searchParams }: { searchParams: Promise<{ month?: string; region?: string; day?: string }> }) {
  const user = await requireUser();
  const { t, num, pick, locale } = await getI18n();
  const params = await searchParams;
  const today = todayIso();

  const region = REGIONS.find((r) => r === params.region) ?? "all";
  const asked = params.month ? Number(params.month) : Number.NaN;
  const month = Number.isInteger(asked) && asked >= 0 && asked < 12 ? asked : today.startsWith(String(HOLIDAY_YEAR)) ? Number(today.slice(5, 7)) - 1 : 0;
  const day = typeof params.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.day) ? params.day : undefined;
  const view: View = { month, region, day };

  const holidays = holidaysFor(region);
  const marks = holidayDays(holidays);
  const leaves = new Map<string, LeaveRequest>();
  for (const request of await listLeaves(user.id)) for (const d of request.days) leaves.set(d, request);

  const holidayName = (h: Holiday) => pick(h.name);
  const meta = (h: Holiday) => `${t.regionName[h.region]}${h.days > 1 ? ` · ${num(h.days)} ${t.days}` : ""}${h.expected ? ` · ${t.expected}` : ""}`;
  const go = (h: Holiday) => viewHref({ month: Number(h.date.slice(5, 7)) - 1, region, day: h.date });
  const leaveText = (request: LeaveRequest) => `${t.leaveName[request.type]} · ${t.statusName[request.status]}`;

  const lead = (new Date(Date.UTC(HOLIDAY_YEAR, month, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(HOLIDAY_YEAR, month + 1, 0)).getUTCDate();
  const cells: (string | null)[] = [...Array<null>(lead).fill(null), ...Array.from({ length: count }, (_, i) => `${HOLIDAY_YEAR}-${pad(month + 1)}-${pad(i + 1)}`)];
  while (cells.length % 7) cells.push(null);

  const selected = day ? marks.get(day) : undefined;
  const selectedLeave = day ? leaves.get(day) : undefined;
  const upcoming = holidays.filter((h) => h.date >= today).slice(0, 5);
  const monthHolidays = holidays.filter((h) => Number(h.date.slice(5, 7)) - 1 === month);

  return (
    <div className="col gap-24">
      <CalendarHeader current="holidays" region={region} />

      <div className="cal-toolbar">
        <div className="chip-row" role="group" aria-label={t.calOffice}>
          {t.regionChips.map(([id, label]) => (
            <Link key={id} href={viewHref({ month, region: id as RegionFilter })} className="chip" aria-current={id === region ? "page" : undefined} scroll={false}>
              {label}
            </Link>
          ))}
        </div>
        <div className="cal-month">
          <Link href={viewHref({ month: (month + 11) % 12, region })} className="btn-2 cal-month__step" aria-label={t.prevMonth} scroll={false}>
            ‹
          </Link>
          <h2 className="h2 cal-month__name">
            {t.months[month]} {HOLIDAY_YEAR}
          </h2>
          <Link href={viewHref({ month: (month + 1) % 12, region })} className="btn-2 cal-month__step" aria-label={t.nextMonth} scroll={false}>
            ›
          </Link>
        </div>
      </div>

      <div className="row-wrap row-wrap--start">
        <section className="tcard main-col cal-card">
          <div className="cal-grid">
            {t.weekdays.map((label) => (
              <div key={label} className="cal-grid__weekday muted">
                {label}
              </div>
            ))}
            {cells.map((key, i) => {
              if (!key) return <span key={`blank-${i}`} aria-hidden="true" />;
              const holiday = marks.get(key);
              const leave = holiday ? undefined : leaves.get(key);
              const name = holiday ? holidayName(holiday) : leave ? leaveText(leave) : "";
              const tone = holiday ? "holiday" : leave ? "leave" : isWeekend(key) ? "weekend" : "day";
              return (
                <Link
                  key={key}
                  href={viewHref({ ...view, day: key })}
                  scroll={false}
                  title={name || undefined}
                  className={`cal-day cal-day--${tone}`}
                  style={holiday ? { background: REGION_COLOR[holiday.region] } : undefined}
                  aria-current={key === day ? "date" : undefined}
                >
                  <strong>{num(Number(key.slice(8)))}</strong>
                  <span className="cal-day__name">{name}</span>
                </Link>
              );
            })}
          </div>
          <div className="cal-legend">
            <span>
              <span className="cal-legend__swatch" style={{ background: REGION_COLOR.UAE }} />
              {t.regionName.UAE}
            </span>
            <span>
              <span className="cal-legend__swatch" style={{ background: REGION_COLOR.Egypt }} />
              {t.regionName.Egypt}
            </span>
            <span>
              <span className="cal-legend__swatch" style={{ background: REGION_COLOR.Both }} />
              {t.regionName.Both}
            </span>
            <span>
              <span className="cal-legend__swatch cal-legend__swatch--weekend" />
              {t.weekendL}
            </span>
            <span className="cal-legend__hint">{t.tapHint}</span>
          </div>
        </section>

        <aside className="col side-col gap-16">
          {day ? (
            <section className="tcard gap-10">
              <div className="cal-selected__head">
                <span className="eyebrow">{t.selectedDay}</span>
                <Link href={viewHref({ month, region })} className="link-btn" scroll={false}>
                  {t.clearL}
                </Link>
              </div>
              <strong>{longDate(day, locale)}</strong>
              {selected ? (
                <>
                  <div className="cal-selected" style={{ background: REGION_COLOR[selected.region] }}>
                    <strong>{holidayName(selected)}</strong>
                    <div>{`${t.regionName[selected.region]}${selected.days > 1 ? ` · ${num(selected.days)} ${t.days}` : ""}`}</div>
                  </div>
                  {selected.expected ? <p className="muted fs-13">{t.expectedNote}</p> : null}
                </>
              ) : (
                <p className="muted">{t.noHolDay}</p>
              )}
              {!selected && isWeekend(day) ? <p className="muted">{t.weekendNo}</p> : null}
              {selectedLeave ? (
                <p className="muted">
                  {t.onLeaveL} <strong className="c-ink">{leaveText(selectedLeave)}</strong>
                </p>
              ) : null}
              {!selected && !isWeekend(day) && !selectedLeave ? (
                <Link href={`/calendar/leaves?start=${day}`} className="btn">
                  {t.requestFromDay}
                </Link>
              ) : null}
            </section>
          ) : null}
          <section className="tcard gap-4">
            <span className="eyebrow cal-list-title">{t.comingUp}</span>
            {upcoming.map((h) => (
              <HolidayRow key={h.date} href={go(h)} day={num(Number(h.date.slice(8)))} month={t.monthsShort[Number(h.date.slice(5, 7)) - 1]} name={holidayName(h)} meta={meta(h)} color={REGION_COLOR[h.region]} />
            ))}
          </section>
        </aside>
      </div>

      <section className="tcard gap-4">
        <span className="eyebrow cal-list-title">{t.thisMonth}</span>
        {monthHolidays.map((h) => (
          <HolidayRow key={h.date} href={go(h)} day={num(Number(h.date.slice(8)))} month={t.monthsShort[Number(h.date.slice(5, 7)) - 1]} name={holidayName(h)} meta={meta(h)} color={REGION_COLOR[h.region]} />
        ))}
        {monthHolidays.length === 0 ? <p className="muted">{t.noneMonth}</p> : null}
      </section>

      <section className="tcard gap-12">
        <span className="eyebrow">{t.allHolsT}</span>
        <div className="all-holidays">
          {holidays.map((h) => (
            <Link key={h.date} href={go(h)} className="all-holidays__item" scroll={false}>
              <span className="dot" style={{ background: REGION_COLOR[h.region] }} />
              <span className="all-holidays__date">
                {num(Number(h.date.slice(8)))} {t.monthsShort[Number(h.date.slice(5, 7)) - 1]}
              </span>
              <span className="ellipsis">{holidayName(h)}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
