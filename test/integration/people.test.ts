import assert from "node:assert/strict";
import { test } from "node:test";
import { withTemporaryDatabase } from "./support.ts";

withTemporaryDatabase("people");
const { db } = await import("../../database/index.ts");
const { createPerson, emailTaken, getOrganisation } = await import("../../nbe/services/teams.ts");
const { orgView } = await import("../../nbe/rules/org.ts");

const add = (name: string, teamId: number | null) =>
  createPerson({ name, email: `${name.toLowerCase()}@neuravic.test`, office: "dubai", teamId, passwordHash: "x" });

test("a new person gets a numbered employee id, is confirmed, and lands in their team", () => {
  const [team] = getOrganisation().teams;
  const id = add("Lara", team.id);
  const row = getOrganisation().people.find((person) => person.id === id)!;
  assert.equal(row.team_id, team.id);
  assert.equal(row.role, "member");
  assert.equal(row.office, "dubai");
  const stored = db().prepare("SELECT employee_id, email_verified_at FROM users WHERE id = ?").get(id) as { employee_id: string; email_verified_at: string | null };
  assert.match(stored.employee_id, /^NV-[0-9]{4}$/);
  assert.ok(stored.email_verified_at, "a person added by a manager does not need to confirm their email");
});

test("the same email cannot be added twice, in any letter case", () => {
  add("Mina", null);
  assert.equal(emailTaken("mina@neuravic.test"), true);
  assert.equal(emailTaken("MINA@neuravic.test"), true);
  assert.equal(emailTaken("nobody@neuravic.test"), false);
  assert.throws(() => add("Mina", null), /UNIQUE|constraint/i);
});

test("a person added without a team shows up as unassigned to an admin", () => {
  const before = orgView(getOrganisation(), { id: 0, role: "admin" }).unassigned;
  add("Nour", null);
  assert.equal(orgView(getOrganisation(), { id: 0, role: "admin" }).unassigned, before + 1);
});

test("a member sees only the people in their own team", () => {
  const [first, second] = getOrganisation().teams;
  const a = add("Omar", first.id);
  add("Pia", second.id);
  const view = orgView(getOrganisation(), { id: a, role: "member" });
  assert.deepEqual(view.people.map((person) => person.name), ["Lara", "Omar"]);
  assert.ok(view.people.every((person) => person.team_id === first.id));
});
