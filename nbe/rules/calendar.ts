import { HOLIDAYS, type Holiday, type Region } from "../data/holidays.ts";
import { addDays, toUtc } from "../utils/format.ts";

export type RegionFilter = "all" | "UAE" | "Egypt";

/** Holidays that apply to the chosen office (a "Both" holiday applies to either). */
export const holidaysFor = (region: RegionFilter) =>
  HOLIDAYS.filter((holiday) => region === "all" || holiday.region === "Both" || holiday.region === region);

/** Every day off, by date, for the given holidays (a three-day Eid marks three dates). */
export function holidayDays(holidays: Holiday[] = HOLIDAYS) {
  const days = new Map<string, Holiday>();
  for (const holiday of holidays) for (let i = 0; i < holiday.days; i++) days.set(addDays(holiday.date, i), holiday);
  return days;
}

/** 0 = Monday … 6 = Sunday. */
export const weekdayIndex = (iso: string) => (new Date(toUtc(iso)).getUTCDay() + 6) % 7;
/** Saturday and Sunday. */
export const isWeekend = (iso: string) => weekdayIndex(iso) >= 5;

/**
 * The first `count` working days from `start` on: weekends, public holidays and days in `taken` are skipped. Stops
 * after 60 calendar days so a bad input can never loop for long.
 */
export function workingDays(start: string, count: number, taken: Set<string> = new Set(), holidays = holidayDays()) {
  const out: string[] = [];
  for (let day = start, guard = 0; out.length < count && guard < 60; day = addDays(day, 1), guard++) {
    if (!isWeekend(day) && !holidays.has(day) && !taken.has(day)) out.push(day);
  }
  return out;
}

/** The colours the calendar uses for each office. */
export const REGION_COLOR: Record<Region, string> = {
  UAE: "var(--blue)",
  Egypt: "#0F766E",
  Both: "linear-gradient(135deg,var(--blue) 0%,var(--blue) 50%,#0F766E 50%,#0F766E 100%)",
};

/** Holidays that have not ended yet, soonest first. */
export function upcomingHolidays(today: string, holidays: Holiday[] = HOLIDAYS) {
  return holidays.filter((holiday) => addDays(holiday.date, holiday.days - 1) >= today);
}
