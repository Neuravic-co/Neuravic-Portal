import assert from "node:assert/strict";
import { test } from "node:test";
import { addUser, withTemporaryDatabase } from "./support.ts";

withTemporaryDatabase("admin");
const { one, run } = await import("../../database/index.ts");
const { AUDIT_ACTIONS, audit } = await import("../../nbe/services/audit.ts");
const { AUDIT_PAGE_SIZE, accountCounts, endAllSessions, findAccount, invalidatePassword, listAccounts, listAudit, setAccountStatus } = await import("../../nbe/services/admin.ts");

const ada = await addUser("Ada", "admin");
const ben = await addUser("Ben");
const cy = await addUser("Cy");

const addSession = (userId: number, token: string) => run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", [token, userId, Date.now() + 60_000]);
const sessionsOf = async (userId: number) => (await one<{ n: number }>("SELECT COUNT(*) AS n FROM sessions WHERE user_id = $1", [userId]))!.n;

test("accounts can be searched by name or email and narrowed to blocked ones", async () => {
  assert.deepEqual((await listAccounts()).map((account) => account.full_name), ["Ada", "Ben", "Cy"]);
  assert.deepEqual((await listAccounts({ query: "ben@" })).map((account) => account.full_name), ["Ben"]);
  assert.deepEqual((await listAccounts({ query: "  CY " })).map((account) => account.full_name), ["Cy"]);
  assert.deepEqual(await listAccounts({ query: "100%" }), [], "a percent sign is searched for literally, not as a wildcard");
  await setAccountStatus(cy, "blocked");
  assert.deepEqual((await listAccounts({ status: "blocked" })).map((account) => account.full_name), ["Cy"]);
  assert.deepEqual(await accountCounts(), { total: 3, blocked: 1 });
  await setAccountStatus(cy, "active");
  assert.deepEqual(await accountCounts(), { total: 3, blocked: 0 });
});

test("blocking signs the person out at once; unblocking does not bring the sessions back", async () => {
  await addSession(ben, "b1");
  await addSession(ben, "b2");
  await setAccountStatus(ben, "blocked");
  assert.equal((await findAccount(ben))?.account_status, "blocked");
  assert.equal(await sessionsOf(ben), 0);
  await setAccountStatus(ben, "active");
  assert.equal((await findAccount(ben))?.account_status, "active");
  assert.equal(await sessionsOf(ben), 0);
});

test("signing out everywhere only affects that person", async () => {
  await addSession(ben, "b3");
  await addSession(ada, "a1");
  await endAllSessions(ben);
  assert.equal(await sessionsOf(ben), 0);
  assert.equal(await sessionsOf(ada), 1);
});

test("forcing a reset replaces the password hash and signs the person out", async () => {
  await addSession(cy, "c1");
  await invalidatePassword(cy, "unusable-hash");
  assert.equal((await one<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = $1", [cy]))?.password_hash, "unusable-hash");
  assert.equal(await sessionsOf(cy), 0);
  assert.equal(await findAccount(9999), null);
});

test("the audit log is newest first and can be filtered by event and searched", async () => {
  await audit({ id: ada, email: "ada@example.com" }, "account.blocked", "ben@example.com");
  await audit({ id: ada, email: "ada@example.com" }, "sessions.ended", "cy@example.com");
  await audit(null, "signin.failed", "someone@elsewhere.test");

  const all = await listAudit();
  assert.equal(all.total, 3);
  assert.deepEqual(all.rows.map((row) => row.action), ["signin.failed", "sessions.ended", "account.blocked"]);
  assert.equal(all.rows[0].actor_email, "");
  assert.deepEqual((await listAudit({ action: "sessions.ended" })).rows.map((row) => row.detail), ["cy@example.com"]);
  assert.deepEqual((await listAudit({ query: "elsewhere" })).rows.map((row) => row.action), ["signin.failed"]);
  assert.deepEqual((await listAudit({ query: "ada@", action: "account.blocked" })).rows.map((row) => row.detail), ["ben@example.com"]);
  assert.equal((await listAudit({ action: "nonsense" })).total, 0);
});

test("the audit log is paged and a page number out of range is pulled back in", async () => {
  for (let i = 0; i < AUDIT_PAGE_SIZE + 5; i++) await audit({ id: ada, email: "ada@example.com" }, "signin.success", `run ${i}`);
  const first = await listAudit({ action: "signin.success" });
  assert.equal(first.rows.length, AUDIT_PAGE_SIZE);
  assert.equal(first.pages, 2);
  assert.equal((await listAudit({ action: "signin.success", page: 2 })).rows.length, 5);
  assert.equal((await listAudit({ action: "signin.success", page: 99 })).page, 2);
  assert.equal((await listAudit({ action: "signin.success", page: -3 })).page, 1);
  assert.equal((await listAudit({ action: "signin.success", page: Number.NaN })).page, 1);
});

test("every kind of event the portal records can be filtered for in the admin screen", async () => {
  assert.equal(new Set(AUDIT_ACTIONS).size, AUDIT_ACTIONS.length, "no duplicates");
  for (const action of ["account.blocked", "account.unblocked", "password.reset.forced", "sessions.ended"]) {
    assert.ok((AUDIT_ACTIONS as readonly string[]).includes(action), action);
  }
});
