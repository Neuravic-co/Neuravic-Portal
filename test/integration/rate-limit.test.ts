import assert from "node:assert/strict";
import { test } from "node:test";
import { withTemporaryDatabase } from "./support.ts";

withTemporaryDatabase("rate");
const { allowAttempt, clearAttempts } = await import("../../nbe/auth/rate-limit.ts");
const { one, run } = await import("../../database/index.ts");

const stored = async (key: string) => (await one<{ count: number }>("SELECT COUNT(*) AS count FROM rate_limits WHERE key = $1", [key]))!.count;

test("allows up to the limit, then blocks", async () => {
  for (let i = 0; i < 3; i++) assert.equal(await allowAttempt("a", 3), true);
  assert.equal(await allowAttempt("a", 3), false);
  assert.equal(await allowAttempt("a", 3), false);
});

test("keys are independent", async () => {
  assert.equal(await allowAttempt("b1", 1), true);
  assert.equal(await allowAttempt("b1", 1), false);
  assert.equal(await allowAttempt("b2", 1), true);
});

test("attempts made at the same moment cannot get past the limit", async () => {
  const results = await Promise.all(Array.from({ length: 12 }, () => allowAttempt("burst", 3)));
  assert.equal(results.filter(Boolean).length, 3);
});

test("clearAttempts resets a key", async () => {
  await allowAttempt("c", 1);
  assert.equal(await allowAttempt("c", 1), false);
  await clearAttempts("c");
  assert.equal(await allowAttempt("c", 1), true);
});

test("attempts older than the window stop counting", async () => {
  assert.equal(await allowAttempt("old", 1), true);
  assert.equal(await allowAttempt("old", 1), false);
  await run("UPDATE rate_limits SET at = at - $1 WHERE key = 'old'", [16 * 60 * 1000]);
  assert.equal(await allowAttempt("old", 1), true);
});

test("attempts are stored in the database, so they survive a restart", async () => {
  await allowAttempt("persisted", 2);
  assert.equal(await stored("persisted"), 1);
});

test("old attempts are swept away, so the table does not grow without limit", async () => {
  await run("INSERT INTO rate_limits (key, at) SELECT 'stale-' || n, 0 FROM generate_series(1, 1000) AS n");
  // A sweep runs at least once every 500 attempts.
  for (let i = 0; i < 500; i++) await allowAttempt(`flood-${i}`, 5);
  assert.equal((await one<{ count: number }>("SELECT COUNT(*) AS count FROM rate_limits WHERE at = 0"))!.count, 0);
});
