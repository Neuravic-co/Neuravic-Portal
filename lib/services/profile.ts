import "server-only";
import { db } from "../db/index.ts";

/** Passwords must be changed this many days after the last change (or after the account was made). */
export const PASSWORD_MAX_AGE_DAYS = 365;

export type MaritalStatus = "single" | "engaged" | "married";
export const MARITAL_STATUSES: MaritalStatus[] = ["single", "engaged", "married"];
export const asMarital = (value: string): MaritalStatus => (MARITAL_STATUSES.includes(value as MaritalStatus) ? (value as MaritalStatus) : "single");

export type AccountStatus = "active" | "issue" | "blocked";

/** The day the current password must be changed by, YYYY-MM-DD. */
export function passwordDueOn(user: { password_changed_at: string | null; created_at: string }) {
  const from = Date.parse(user.password_changed_at ?? user.created_at);
  return new Date(from + PASSWORD_MAX_AGE_DAYS * 86_400_000).toISOString().slice(0, 10);
}

export function saveBio(userId: number, bio: string) {
  db().prepare("UPDATE users SET bio = ? WHERE id = ?").run(bio, userId);
}

export function saveMaritalStatus(userId: number, status: MaritalStatus) {
  db().prepare("UPDATE users SET marital_status = ? WHERE id = ?").run(status, userId);
}

/** The team and entity a person belongs to, through their first team. Empty strings when they have no team yet. */
export function placementOf(userId: number) {
  const row = db()
    .prepare(
      `SELECT t.name AS team, e.name AS entity FROM team_members m JOIN teams t ON t.id = m.team_id JOIN entities e ON e.id = t.entity_id
       WHERE m.user_id = ? ORDER BY m.added_at LIMIT 1`,
    )
    .get(userId) as { team: string; entity: string } | undefined;
  return { team: row?.team ?? "", entity: row?.entity ?? "" };
}

/** A person's profile is complete once they have written a bio. */
export const profileComplete = (user: { bio: string }) => user.bio.trim().length > 0;
