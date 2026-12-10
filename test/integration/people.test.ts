import assert from "node:assert/strict";
import { test } from "node:test";
import { withTemporaryDatabase } from "./support.ts";

withTemporaryDatabase("people");
const { one } = await import("../../database/index.ts");
const { createPerson, emailTaken, getOrganisation } = await import("../../nbe/services/teams.ts");
const { orgView } = await import("../../nbe/rules/org.ts");

const add = (name: string, teamId: number | null) =>
  createPerson({ name, email: `${name.toLowerCase()}@neuravic.test`, office: "dubai", teamId, passwordHash: "x" });

test("a new person gets a numbered employee id, is confirmed, and lands in their team", async () => {
  const [team] = (await getOrganisation()).teams;
  const id = await add("Lara", team.id);
  const row = (await getOrganisation()).people.find((person) => person.id === id)!;
  assert.equal(row.team_id, team.id);
  assert.equal(row.role, "member");
  assert.equal(row.office, "dubai");
  const stored = (await one<{ employee_id: string; email_verified_at: string | null }>("SELECT employee_id, email_verified_at FROM users WHERE id = $1", [id]))!;
  assert.match(stored.employee_id, /^NV-[0-9]{4}$/);
  assert.ok(stored.email_verified_at, "a person added by a manager does not need to confirm their email");
});

test("the same email cannot be added twice, in any letter case", async () => {
  await add("Mina", null);
  assert.equal(await emailTaken("mina@neuravic.test"), true);
  assert.equal(await emailTaken("MINA@neuravic.test"), true);
  assert.equal(await emailTaken("nobody@neuravic.test"), false);
  await assert.rejects(add("Mina", null), /unique|constraint/i);
});

test("a person added without a team shows up as unassigned to an admin", async () => {
  const before = orgView(await getOrganisation(), { id: 0, role: "admin" }).unassigned;
  await add("Nour", null);
  assert.equal(orgView(await getOrganisation(), { id: 0, role: "admin" }).unassigned, before + 1);
});

test("a member sees only the people in their own team", async () => {
  const [first, second] = (await getOrganisation()).teams;
  const a = await add("Omar", first.id);
  await add("Pia", second.id);
  const view = orgView(await getOrganisation(), { id: a, role: "member" });
  assert.deepEqual(view.people.map((person) => person.name), ["Lara", "Omar"]);
  assert.ok(view.people.every((person) => person.team_id === first.id));
});
