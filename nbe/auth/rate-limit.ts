import "server-only";
import { lock, one, run, transaction } from "../../database/index.ts";

const WINDOW_MS = 15 * 60 * 1000;
/** Upper bound on stored attempts, so a flood of made-up emails cannot grow the database without limit. */
const MAX_ROWS = 50_000;
const SWEEP_EVERY = 500;
let inserts = 0;
let lastSweep = 0;

/** Drops attempts older than the window; if the table is still too big, drops the oldest rows. */
async function sweep(now: number) {
  await run("DELETE FROM rate_limits WHERE at <= $1", [now - WINDOW_MS]);
  const { count } = (await one<{ count: number }>("SELECT COUNT(*) AS count FROM rate_limits"))!;
  if (count > MAX_ROWS) {
    await run("DELETE FROM rate_limits WHERE ctid IN (SELECT ctid FROM rate_limits ORDER BY at ASC LIMIT $1)", [count - MAX_ROWS]);
  }
}

/**
 * Allows `limit` attempts per key in a 15 minute window. Attempts live in the portal database, so they survive a
 * restart and are shared by every server instance.
 */
export async function allowAttempt(key: string, limit: number) {
  const now = Date.now();
  inserts += 1;
  if (inserts % SWEEP_EVERY === 0 || now - lastSweep >= WINDOW_MS) {
    lastSweep = now;
    await sweep(now);
  }
  return transaction(async () => {
    // Attempts on one key take turns, so a burst cannot all be counted before any of them is stored.
    await lock(`rate:${key}`);
    const { count } = (await one<{ count: number }>("SELECT COUNT(*) AS count FROM rate_limits WHERE key = $1 AND at > $2", [key, now - WINDOW_MS]))!;
    if (count >= limit) return false;
    await run("INSERT INTO rate_limits (key, at) VALUES ($1, $2)", [key, now]);
    return true;
  });
}

export async function clearAttempts(key: string) {
  await run("DELETE FROM rate_limits WHERE key = $1", [key]);
}
