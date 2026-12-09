import "server-only";
import { db, plain } from "../../database/index.ts";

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

export type Member = { name: string; relation: "self" | "spouse" | "child" };

/**
 * The person's family as PIMS shows it: the spouse or fiancé(e) unless single, the children, and everyone covered by
 * medical insurance (the person, a spouse once married, and the children).
 */
export function familyOf(user: { id: number; full_name: string }, marital: "single" | "engaged" | "married") {
  const family = listFamily(user.id);
  const spouse = marital === "single" ? null : (family.find((member) => member.relation === "spouse") ?? null);
  const children = family.filter((member) => member.relation === "child");
  const members: Member[] = [
    { name: user.full_name, relation: "self" },
    ...(spouse && marital === "married" ? [{ name: spouse.name, relation: "spouse" as const }] : []),
    ...children.map((child) => ({ name: child.name, relation: "child" as const })),
  ];
  return { spouse, children, members };
}
