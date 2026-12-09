import assert from "node:assert/strict";
import { test } from "node:test";
import { addDays, daysUntil, escapeHtml, initials, ringDash, RING, shortDate, splitName, todayIso } from "../../nbe/utils/format.ts";

test("dates are read as UTC and added across month and year ends", () => {
  assert.equal(addDays("2027-01-31", 1), "2027-02-01");
  assert.equal(addDays("2026-12-31", 1), "2027-01-01");
  assert.equal(addDays("2027-03-01", -1), "2027-02-28");
  assert.equal(todayIso(Date.UTC(2027, 5, 6, 23, 59)), "2027-06-06");
});

test("days until counts whole days and goes negative once past", () => {
  const now = Date.UTC(2027, 0, 1);
  assert.equal(daysUntil("2027-01-11", now), 10);
  assert.equal(daysUntil("2026-12-31", now), -1);
});

test("short dates fall back to a dash", () => {
  assert.equal(shortDate(null, "en-GB"), "—");
  assert.equal(shortDate("", "en-GB"), "—");
  assert.match(shortDate("2027-01-04", "en-GB"), /4 Jan 2027/);
});

test("initials and names handle extra spaces and single names", () => {
  assert.equal(initials("Zeyad Wael"), "ZW");
  assert.equal(initials("  mona   el   sayed "), "ME");
  assert.equal(initials("Cher"), "C");
  assert.equal(initials(""), "");
  assert.deepEqual(splitName("Mohamed Ali Abssam"), { first: "Mohamed", second: "Ali Abssam" });
  assert.deepEqual(splitName("Cher"), { first: "Cher", second: "" });
});

test("a ring is filled between none and all of the way", () => {
  assert.equal(ringDash(0), `0.0 ${RING}`);
  assert.equal(ringDash(2), ringDash(1));
  assert.equal(ringDash(-1), ringDash(0));
});

test("HTML is escaped in text and attributes", () => {
  assert.equal(escapeHtml(`<a href="x">Tom & 'Jerry'</a>`), "&#60;a href=&#34;x&#34;&#62;Tom &#38; &#39;Jerry&#39;&#60;/a&#62;");
});
