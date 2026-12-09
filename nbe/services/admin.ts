import "server-only";
import { db, plain } from "../../database/index.ts";

export type AccountStatus = "active" | "blocked";

export type Account = {
  id: number;
  full_name: string;
  email: string;
  role: string;
  account_status: AccountStatus;
  team: string | null;
  created_at: string;
  last_login_at: string | null;
  email_verified_at: string | null;
};

/** A LIKE pattern for "contains". `!` escapes `%`, `_` and itself (see ESCAPE below), so a search for "50%" finds exactly that. */
const likePattern = (text: string) => `%${text.replace(/[!%_]/g, (character) => `!${character}`)}%`;

/** Everyone with an account, for the admin People screen. `query` matches name and email; `status` narrows by state. */
export function listAccounts(filter: { query?: string; status?: AccountStatus | "all" } = {}) {
  const pattern = likePattern((filter.query ?? "").trim());
  const status = filter.status && filter.status !== "all" ? filter.status : "";
  return plain<Account>(
    db()
      .prepare(
        `SELECT u.id, u.full_name, u.email, u.role, u.account_status, t.name AS team,
                u.created_at, u.last_login_at, u.email_verified_at
         FROM users u
         LEFT JOIN team_members m ON m.user_id = u.id
         LEFT JOIN teams t ON t.id = m.team_id
         WHERE (u.full_name LIKE ? ESCAPE '!' OR u.email LIKE ? ESCAPE '!')
           AND (? = '' OR u.account_status = ?)
         ORDER BY u.full_name COLLATE NOCASE`,
      )
      .all(pattern, pattern, status, status),
  );
}

export function findAccount(id: number) {
  return listAccounts().find((account) => account.id === id) ?? null;
}

/** Counts of every state, shown above the list whatever filter is chosen. */
export function accountCounts() {
  const row = db()
    .prepare("SELECT COUNT(*) AS total, SUM(account_status = 'blocked') AS blocked FROM users")
    .get() as { total: number; blocked: number | null };
  return { total: row.total, blocked: row.blocked ?? 0 };
}

/** Blocks or unblocks an account. Blocking also ends every session, so it takes effect at once. */
export function setAccountStatus(id: number, status: AccountStatus) {
  const database = db();
  database.prepare("UPDATE users SET account_status = ? WHERE id = ?").run(status, id);
  if (status === "blocked") database.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
}

/** Signs the person out of every browser. */
export function endAllSessions(id: number) {
  db().prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
}

/** Makes the current password unusable (the caller passes a hash of a random value) and signs the person out. */
export function invalidatePassword(id: number, unusableHash: string) {
  const database = db();
  database.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(unusableHash, id);
  database.prepare("DELETE FROM sessions WHERE user_id = ?").run(id);
}

export type AuditRow = { id: number; at: string; actor_email: string; action: string; detail: string };
export const AUDIT_PAGE_SIZE = 50;

/** One page of the audit log, newest first, optionally narrowed to one action and a search over actor and detail. */
export function listAudit(filter: { action?: string; query?: string; page?: number } = {}) {
  const action = filter.action ?? "";
  const pattern = likePattern((filter.query ?? "").trim());
  const where = "(? = '' OR action = ?) AND (actor_email LIKE ? ESCAPE '!' OR detail LIKE ? ESCAPE '!')";
  const database = db();
  const { total } = database.prepare(`SELECT COUNT(*) AS total FROM audit_log WHERE ${where}`).get(action, action, pattern, pattern) as { total: number };
  const pages = Math.max(1, Math.ceil(total / AUDIT_PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.floor(filter.page ?? 1) || 1), pages);
  const rows = plain<AuditRow>(
    database
      .prepare(`SELECT id, at, actor_email, action, detail FROM audit_log WHERE ${where} ORDER BY id DESC LIMIT ? OFFSET ?`)
      .all(action, action, pattern, pattern, AUDIT_PAGE_SIZE, (page - 1) * AUDIT_PAGE_SIZE),
  );
  return { rows, total, page, pages };
}
