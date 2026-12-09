import "server-only";
import { db } from "../../database/index.ts";

/** Every kind of event the audit log records. The admin screen and its labels are built from this list. */
export const AUDIT_ACTIONS = [
  "signup.admin",
  "signup",
  "email.verified",
  "signin.success",
  "signin.failed",
  "signin.blocked",
  "password.reset.requested",
  "password.reset",
  "password.reset.forced",
  "password.changed",
  "person.added",
  "person.moved",
  "team.created",
  "account.blocked",
  "account.unblocked",
  "sessions.ended",
  "backup.created",
  "backup.downloaded",
] as const;

export type AuditAction = (typeof AUDIT_ACTIONS)[number];

/**
 * Records who did something sensitive. Rows go in the `audit_log` table (read it with any SQLite tool). It must never
 * stop the action it describes, so a failure to write is logged and swallowed.
 */
export function audit(actor: { id: number; email?: string } | null, action: AuditAction, detail = "") {
  try {
    db()
      .prepare("INSERT INTO audit_log (actor_id, actor_email, action, detail) VALUES (?, ?, ?, ?)")
      .run(actor?.id ?? null, actor?.email ?? "", action, detail.slice(0, 300));
  } catch (error) {
    console.error("audit log write failed", error);
  }
}
