import "server-only";
import { db, plain } from "../db/index.ts";

export type FamilyMember = { id: number; relation: "spouse" | "child"; name: string; dob: string; nationality: string; since: string };

export function listFamily(userId: number) {
  return plain<FamilyMember>(
    db()
      .prepare("SELECT id, relation, name, dob, nationality, since FROM family_members WHERE user_id = ? ORDER BY relation DESC, dob, id")
      .all(userId),
  );
}

export function addChild(userId: number, name: string, dob: string) {
  db().prepare("INSERT INTO family_members (user_id, relation, name, dob) VALUES (?, 'child', ?, ?)").run(userId, name, dob);
}

/** Removes a child from the person's own record only. */
export function removeChild(userId: number, childId: number) {
  db().prepare("DELETE FROM family_members WHERE id = ? AND user_id = ? AND relation = 'child'").run(childId, userId);
}
