import "server-only";
import { one, query, run, transaction } from "../../database/index.ts";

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
  return query<Account>(
    `SELECT u.id, u.full_name, u.email, u.role, u.account_status, t.name AS team,
            u.created_at, u.last_login_at, u.email_verified_at
     FROM users u
     LEFT JOIN team_members m ON m.user_id = u.id
     LEFT JOIN teams t ON t.id = m.team_id
     WHERE (u.full_name ILIKE $1 ESCAPE '!' OR u.email ILIKE $1 ESCAPE '!')
       AND ($2::text = '' OR u.account_status = $2::text)
     ORDER BY lower(u.full_name)`,
    [pattern, status],
  );
}

export async function findAccount(id: number) {
  return (await listAccounts()).find((account) => account.id === id) ?? null;
}

/** Counts of every state, shown above the list whatever filter is chosen. */
export async function accountCounts() {
  const row = await one<{ total: number; blocked: number }>(
    "SELECT COUNT(*) AS total, COUNT(*) FILTER (WHERE account_status = 'blocked') AS blocked FROM users",
  );
  return { total: row!.total, blocked: row!.blocked };
}

/** Signs the person out of every browser. */
export async function endAllSessions(id: number) {
  await run("DELETE FROM sessions WHERE user_id = $1", [id]);
}

/** Blocks or unblocks an account. Blocking also ends every session, so it takes effect at once. */
export async function setAccountStatus(id: number, status: AccountStatus) {
  await transaction(async () => {
    await run("UPDATE users SET account_status = $1 WHERE id = $2", [status, id]);
    if (status === "blocked") await endAllSessions(id);
  });
}

/** Makes the current password unusable (the caller passes a hash of a random value) and signs the person out. */
export async function invalidatePassword(id: number, unusableHash: string) {
  await transaction(async () => {
    await run("UPDATE users SET password_hash = $1 WHERE id = $2", [unusableHash, id]);
    await endAllSessions(id);
  });
}

export type AuditRow = { id: number; at: string; actor_email: string; action: string; detail: string };
export const AUDIT_PAGE_SIZE = 50;

/** One page of the audit log, newest first, optionally narrowed to one action and a search over actor and detail. */
export async function listAudit(filter: { action?: string; query?: string; page?: number } = {}) {
  const action = filter.action ?? "";
  const pattern = likePattern((filter.query ?? "").trim());
  const where = "($1::text = '' OR action = $1::text) AND (actor_email ILIKE $2 ESCAPE '!' OR detail ILIKE $2 ESCAPE '!')";
  const { total } = (await one<{ total: number }>(`SELECT COUNT(*) AS total FROM audit_log WHERE ${where}`, [action, pattern]))!;
  const pages = Math.max(1, Math.ceil(total / AUDIT_PAGE_SIZE));
  const page = Math.min(Math.max(1, Math.floor(filter.page ?? 1) || 1), pages);
  const rows = await query<AuditRow>(
    `SELECT id, at, actor_email, action, detail FROM audit_log WHERE ${where} ORDER BY id DESC LIMIT $3 OFFSET $4`,
    [action, pattern, AUDIT_PAGE_SIZE, (page - 1) * AUDIT_PAGE_SIZE],
  );
  return { rows, total, page, pages };
}
