import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

process.env.PORTAL_DB_PATH = join(mkdtempSync(join(tmpdir(), "portal-team-")), "team.db");
const { db } = await import("../../database/index.ts");
const { createTeam, getOrganisation, movePerson } = await import("../../nbe/services/teams.ts");

const person = (name: string) =>
  Number(
    db()
      .prepare("INSERT INTO users (employee_id, full_name, email, password_hash) VALUES (?, ?, ?, 'x')")
      .run(`NV-${name}`, name, `${name.toLowerCase()}@example.com`).lastInsertRowid,
  );

test("a new database starts with the Neura and Nurex entities and Neura's teams", () => {
  const org = getOrganisation();
  assert.deepEqual(org.entities.map((e) => e.name), ["Neura", "Nurex"]);
  const neura = org.entities[0].id;
  assert.ok(org.teams.length >= 8);
  assert.ok(org.teams.every((t) => t.entity_id === neura));
});

test("each person has one home team, and moving replaces it", () => {
  const lena = person("Lena");
  const [software, ai] = getOrganisation().teams;
  movePerson(lena, software.id);
  assert.equal(getOrganisation().people.find((p) => p.id === lena)?.team_id, software.id);
  movePerson(lena, ai.id);
  assert.equal(getOrganisation().people.find((p) => p.id === lena)?.team_id, ai.id);
  movePerson(lena, null);
  assert.equal(getOrganisation().people.find((p) => p.id === lena)?.team_id, null);
});

test("creating a team moves the lead into it, makes them a manager and ends their other lead", () => {
  const omar = person("Omar");
  const first = createTeam({ name: "Platform", description: "", entityId: getOrganisation().entities[0].id, parentId: null, leadId: omar }, omar);
  const second = createTeam({ name: "Edge", description: "", entityId: null, parentId: first, leadId: omar }, omar);
  const org = getOrganisation();
  const edge = org.teams.find((t) => t.id === second)!;
  assert.equal(edge.parent_id, first);
  assert.equal(edge.entity_id, org.entities[0].id, "a sub-team takes its parent's entity");
  assert.equal(org.teams.find((t) => t.id === first)?.lead_id, null);
  assert.equal(edge.lead_id, omar);
  const omarRow = org.people.find((p) => p.id === omar)!;
  assert.equal(omarRow.team_id, second);
  assert.equal(omarRow.role, "manager");
});

test("rows are plain objects that can be sent to client components", () => {
  const org = getOrganisation();
  for (const row of [org.entities[0], org.teams[0], org.people[0]]) assert.equal(Object.getPrototypeOf(row), Object.prototype);
});
