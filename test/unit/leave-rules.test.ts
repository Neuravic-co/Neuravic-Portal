import assert from "node:assert/strict";
import { test } from "node:test";
import { nextFreeDay, planLeave, takenDays, usedByType } from "../../nbe/rules/leave-rules.ts";

// 2027-01-01 is a Friday and a public holiday; 2027-01-04 is the Monday after it.
const none = new Set<string>();

test("a leave that starts on a weekend, a holiday, a taken day or no day is refused with the reason", () => {
  const start = (day: string, taken = none) => planLeave({ type: "annual", part: "full", start: day, count: 1 }, taken, 0).problem;
  assert.equal(start("2027-01-02"), "weekend");
  assert.equal(start("2027-01-01"), "holiday");
  assert.equal(start("2027-01-04", new Set(["2027-01-04"])), "taken");
  assert.equal(start(""), "missing");
  assert.equal(start("04/01/2027"), "missing");
});

test("a full-day leave counts working days and skips weekends and holidays", () => {
  const plan = planLeave({ type: "annual", part: "full", start: "2027-01-22", count: 2 }, none, 0);
  // Fri 22, then Mon 25 is Egypt's Revolution Day, so the second day is Tue 26.
  assert.deepEqual(plan.days, ["2027-01-22", "2027-01-26"]);
  assert.equal(plan.amount, 2);
  assert.equal(plan.problem, null);
});

test("a half day is always one day long and counts as half", () => {
  const plan = planLeave({ type: "casual", part: "am", start: "2027-01-04", count: 9 }, none, 0);
  assert.equal(plan.days.length, 1);
  assert.equal(plan.amount, 0.5);
});

test("the count is clamped to at least one day and at most MAX_LEAVE_DAYS", () => {
  assert.equal(planLeave({ type: "unpaid", part: "full", start: "2027-01-04", count: 0 }, none, 0).days.length, 1);
  assert.equal(planLeave({ type: "unpaid", part: "full", start: "2027-01-04", count: -4 }, none, 0).days.length, 1);
  assert.equal(planLeave({ type: "unpaid", part: "full", start: "2027-01-04", count: 500 }, none, 0).days.length, 30);
});

test("going over the yearly allowance is flagged, except for types with no allowance", () => {
  const ask = (type: "annual" | "unpaid" | "wfh", used: number) => planLeave({ type, part: "full", start: "2027-01-04", count: 3 }, none, used).over;
  assert.equal(ask("annual", 18), false); // 21 of 21
  assert.equal(ask("annual", 19), true);
  assert.equal(ask("unpaid", 100), false);
  assert.equal(ask("wfh", 100), false);
});

test("days already taken are skipped when counting", () => {
  const plan = planLeave({ type: "annual", part: "full", start: "2027-01-04", count: 3 }, new Set(["2027-01-05"]), 0);
  assert.deepEqual(plan.days, ["2027-01-04", "2027-01-06", "2027-01-08"]);
});

test("nextFreeDay finds the first working day that is not taken", () => {
  assert.equal(nextFreeDay("2027-01-01", none), "2027-01-04");
  assert.equal(nextFreeDay("2027-01-04", new Set(["2027-01-04", "2027-01-05"])), "2027-01-06");
});

test("rejected requests count for nothing", () => {
  const requests = [
    { type: "annual" as const, amount: 3, status: "approved" as const },
    { type: "annual" as const, amount: 2, status: "pending" as const },
    { type: "annual" as const, amount: 5, status: "rejected" as const },
    { type: "sick" as const, amount: 1, status: "approved" as const },
  ];
  const used = usedByType(requests);
  assert.equal(used.annual, 5);
  assert.equal(used.sick, 1);
  assert.equal(used.casual, 0);

  const days = takenDays([
    { days: ["2027-01-04"], status: "approved" },
    { days: ["2027-01-05"], status: "rejected" },
  ]);
  assert.deepEqual([...days], ["2027-01-04"]);
});
