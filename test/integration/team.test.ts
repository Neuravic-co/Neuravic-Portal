import assert from "node:assert/strict";
import { test } from "node:test";
import { addUser, withTemporaryDatabase } from "./support.ts";

withTemporaryDatabase("team");
const { createTeam, getOrganisation, movePerson } = await import("../../nbe/services/teams.ts");

test("a new database starts with the Neura and Nurex entities and Neura's teams", async () => {
  const org = await getOrganisation();
  assert.deepEqual(org.entities.map((e) => e.name), ["Neura", "Nurex"]);
  const neura = org.entities[0].id;
  assert.ok(org.teams.length >= 8);
  assert.ok(org.teams.every((t) => t.entity_id === neura));
});

test("each person has one home team, and moving replaces it", async () => {
  const lena = await addUser("Lena");
  const [software, ai] = (await getOrganisation()).teams;
  await movePerson(lena, software.id);
  assert.equal((await getOrganisation()).people.find((p) => p.id === lena)?.team_id, software.id);
  await movePerson(lena, ai.id);
  assert.equal((await getOrganisation()).people.find((p) => p.id === lena)?.team_id, ai.id);
  await movePerson(lena, null);
  assert.equal((await getOrganisation()).people.find((p) => p.id === lena)?.team_id, null);
});

test("creating a team moves the lead into it, makes them a manager and ends their other lead", async () => {
  const omar = await addUser("Omar");
  const first = await createTeam({ name: "Platform", description: "", entityId: (await getOrganisation()).entities[0].id, parentId: null, leadId: omar }, omar);
  const second = await createTeam({ name: "Edge", description: "", entityId: null, parentId: first, leadId: omar }, omar);
  const org = await getOrganisation();
  const edge = org.teams.find((t) => t.id === second)!;
  assert.equal(edge.parent_id, first);
  assert.equal(edge.entity_id, org.entities[0].id, "a sub-team takes its parent's entity");
  assert.equal(org.teams.find((t) => t.id === first)?.lead_id, null);
  assert.equal(edge.lead_id, omar);
  const omarRow = org.people.find((p) => p.id === omar)!;
  assert.equal(omarRow.team_id, second);
  assert.equal(omarRow.role, "manager");
});
