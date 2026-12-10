import "server-only";
import { query, run } from "../../database/index.ts";

export type FamilyMember = { id: number; relation: "spouse" | "child"; name: string; dob: string; nationality: string; since: string };

export function listFamily(userId: number) {
  return query<FamilyMember>("SELECT id, relation, name, dob, nationality, since FROM family_members WHERE user_id = $1 ORDER BY relation DESC, dob, id", [userId]);
}

export async function addChild(userId: number, name: string, dob: string) {
  await run("INSERT INTO family_members (user_id, relation, name, dob) VALUES ($1, 'child', $2, $3)", [userId, name, dob]);
}

/** Removes a child from the person's own record only. */
export async function removeChild(userId: number, childId: number) {
  await run("DELETE FROM family_members WHERE id = $1 AND user_id = $2 AND relation = 'child'", [childId, userId]);
}

export type Member = { name: string; relation: "self" | "spouse" | "child" };

/**
 * The person's family as PIMS shows it: the spouse or fiancé(e) unless single, the children, and everyone covered by
 * medical insurance (the person, a spouse once married, and the children).
 */
export async function familyOf(user: { id: number; full_name: string }, marital: "single" | "engaged" | "married") {
  const family = await listFamily(user.id);
  const spouse = marital === "single" ? null : (family.find((member) => member.relation === "spouse") ?? null);
  const children = family.filter((member) => member.relation === "child");
  const members: Member[] = [
    { name: user.full_name, relation: "self" },
    ...(spouse && marital === "married" ? [{ name: spouse.name, relation: "spouse" as const }] : []),
    ...children.map((child) => ({ name: child.name, relation: "child" as const })),
  ];
  return { spouse, children, members };
}
