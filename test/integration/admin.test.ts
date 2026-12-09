import assert from "node:assert/strict";
import { test } from "node:test";
import { addUser, withTemporaryDatabase } from "./support.ts";

withTemporaryDatabase("admin");
const { db } = await import("../../database/index.ts");
const { AUDIT_ACTIONS, audit } = await import("../../nbe/services/audit.ts");
const { AUDIT_PAGE_SIZE, accountCounts, endAllSessions, findAccount, invalidatePassword, listAccounts, listAudit, setAccountStatus } = await import("../../nbe/services/admin.ts");

const ada = addUser(db(), "Ada", "admin");
const ben = addUser(db(), "Ben");
const cy = addUser(db(), "Cy");

const addSession = (userId: number, token: string) => db().prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)").run(token, userId, Date.now() + 60_000);
const sessionsOf = (userId: number) => (db().prepare("SELECT COUNT(*) AS n FROM sessions WHERE user_id = ?").get(userId) as { n: number }).n;

test("accounts can be searched by name or email and narrowed to blocked ones", () => {
  assert.deepEqual(listAccounts().map((account) => account.full_name), ["Ada", "Ben", "Cy"]);
  assert.deepEqual(listAccounts({ query: "ben@" }).map((account) => account.full_name), ["Ben"]);
  assert.deepEqual(listAccounts({ query: "  CY " }).map((account) => account.full_name), ["Cy"]);
  assert.deepEqual(listAccounts({ query: "100%" }), [], "a percent sign is searched for literally, not as a wildcard");
  setAccountStatus(cy, "blocked");
  assert.deepEqual(listAccounts({ status: "blocked" }).map((account) => account.full_name), ["Cy"]);
  assert.deepEqual(accountCounts(), { total: 3, blocked: 1 });
  setAccountStatus(cy, "active");
  assert.deepEqual(accountCounts(), { total: 3, blocked: 0 });
});

test("blocking signs the person out at once; unblocking does not bring the sessions back", () => {
  addSession(ben, "b1");
  addSession(ben, "b2");
  setAccountStatus(ben, "blocked");
  assert.equal(findAccount(ben)?.account_status, "blocked");
  assert.equal(sessionsOf(ben), 0);
  setAccountStatus(ben, "active");
  assert.equal(findAccount(ben)?.account_status, "active");
  assert.equal(sessionsOf(ben), 0);
});

test("signing out everywhere only affects that person", () => {
  addSession(ben, "b3");
  addSession(ada, "a1");
  endAllSessions(ben);
  assert.equal(sessionsOf(ben), 0);
  assert.equal(sessionsOf(ada), 1);
});

test("forcing a reset replaces the password hash and signs the person out", () => {
  addSession(cy, "c1");
  invalidatePassword(cy, "unusable-hash");
  assert.equal((db().prepare("SELECT password_hash FROM users WHERE id = ?").get(cy) as { password_hash: string }).password_hash, "unusable-hash");
  assert.equal(sessionsOf(cy), 0);
  assert.equal(findAccount(9999), null);
});

test("the audit log is newest first and can be filtered by event and searched", () => {
  audit({ id: ada, email: "ada@example.com" }, "account.blocked", "ben@example.com");
  audit({ id: ada, email: "ada@example.com" }, "backup.created", "portal-1.db");
  audit(null, "signin.failed", "someone@elsewhere.test");

  const all = listAudit();
  assert.equal(all.total, 3);
  assert.deepEqual(all.rows.map((row) => row.action), ["signin.failed", "backup.created", "account.blocked"]);
  assert.equal(all.rows[0].actor_email, "");
  assert.deepEqual(listAudit({ action: "backup.created" }).rows.map((row) => row.detail), ["portal-1.db"]);
  assert.deepEqual(listAudit({ query: "elsewhere" }).rows.map((row) => row.action), ["signin.failed"]);
  assert.deepEqual(listAudit({ query: "ada@", action: "account.blocked" }).rows.map((row) => row.detail), ["ben@example.com"]);
  assert.equal(listAudit({ action: "nonsense" }).total, 0);
});

test("the audit log is paged and a page number out of range is pulled back in", () => {
  for (let i = 0; i < AUDIT_PAGE_SIZE + 5; i++) audit({ id: ada, email: "ada@example.com" }, "signin.success", `run ${i}`);
  const first = listAudit({ action: "signin.success" });
  assert.equal(first.rows.length, AUDIT_PAGE_SIZE);
  assert.equal(first.pages, 2);
  assert.equal(listAudit({ action: "signin.success", page: 2 }).rows.length, 5);
  assert.equal(listAudit({ action: "signin.success", page: 99 }).page, 2);
  assert.equal(listAudit({ action: "signin.success", page: -3 }).page, 1);
  assert.equal(listAudit({ action: "signin.success", page: Number.NaN }).page, 1);
});

test("every kind of event the portal records can be filtered for in the admin screen", () => {
  assert.equal(new Set(AUDIT_ACTIONS).size, AUDIT_ACTIONS.length, "no duplicates");
  for (const action of ["account.blocked", "account.unblocked", "password.reset.forced", "sessions.ended", "backup.created", "backup.downloaded"]) {
    assert.ok((AUDIT_ACTIONS as readonly string[]).includes(action), action);
  }
});
