import assert from "node:assert/strict";
import { test } from "node:test";
import { HOLIDAYS } from "../../nbe/data/holidays.ts";
import { holidayDays, holidaysFor, isWeekend, upcomingHolidays, weekdayIndex, workingDays } from "../../nbe/rules/calendar.ts";

test("weekdays run from Monday (0) to Sunday (6)", () => {
  assert.equal(weekdayIndex("2027-01-04"), 0);
  assert.equal(weekdayIndex("2027-01-10"), 6);
  assert.equal(isWeekend("2027-01-02"), true);
  assert.equal(isWeekend("2027-01-03"), true);
  assert.equal(isWeekend("2027-01-04"), false);
});

test("a multi-day holiday marks every one of its days", () => {
  const days = holidayDays();
  for (const day of ["2027-03-10", "2027-03-11", "2027-03-12"]) assert.equal(days.get(day)?.name.en, "Eid al-Fitr");
  assert.equal(days.has("2027-03-13"), false);
});

test("a region sees its own holidays and the shared ones", () => {
  const names = (region: "UAE" | "Egypt") => new Set(holidaysFor(region).map((holiday) => holiday.name.en));
  assert.ok(names("UAE").has("National Day"));
  assert.ok(!names("UAE").has("Coptic Christmas"));
  assert.ok(names("Egypt").has("Coptic Christmas"));
  assert.ok(names("Egypt").has("Eid al-Fitr"));
  assert.equal(holidaysFor("all").length, HOLIDAYS.length);
});

test("working days skip weekends, holidays and taken days, and stop after a bounded search", () => {
  assert.deepEqual(workingDays("2027-01-01", 2), ["2027-01-04", "2027-01-05"]);
  assert.deepEqual(workingDays("2027-01-04", 2, new Set(["2027-01-04"])), ["2027-01-05", "2027-01-06"]);
  const everyDayTaken = { has: () => true } as unknown as Set<string>;
  assert.deepEqual(workingDays("2027-01-04", 5, everyDayTaken), []);
});

test("upcoming holidays include one that is still running and drop one that has ended", () => {
  const upcoming = (today: string) => upcomingHolidays(today).map((holiday) => holiday.date);
  assert.ok(upcoming("2027-03-12").includes("2027-03-10"), "last day of Eid al-Fitr");
  assert.ok(!upcoming("2027-03-13").includes("2027-03-10"));
  assert.equal(upcoming("2028-01-01").length, 0);
});

test("every holiday is well formed and the list is in date order", () => {
  for (const holiday of HOLIDAYS) {
    assert.match(holiday.date, /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(holiday.days >= 1);
    assert.ok(holiday.name.en && holiday.name.ar, `${holiday.date} has both names`);
  }
  const dates = HOLIDAYS.map((holiday) => holiday.date);
  assert.deepEqual(dates, [...dates].sort());
});
