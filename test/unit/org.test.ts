import assert from "node:assert/strict";
import { test } from "node:test";
import { nodeId, orgView } from "../../nbe/rules/org.ts";
import type { Organisation } from "../../nbe/services/teams.ts";

const person = (id: number, name: string, role: string, team_id: number | null) => ({ id, name, email: `${name.toLowerCase()}@example.com`, office: "cairo", role, department: "", team_id });

const org: Organisation = {
  entities: [{ id: 1, name: "Neura" }],
  teams: [
    { id: 10, name: "Software", description: "Builds the portal", entity_id: 1, parent_id: null, lead_id: 2 },
    { id: 11, name: "Platform", description: "", entity_id: 1, parent_id: 10, lead_id: null },
    { id: 12, name: "Design", description: "", entity_id: 1, parent_id: null, lead_id: null },
  ],
  people: [person(1, "Ada", "admin", null), person(2, "Ben", "manager", 10), person(3, "Cy", "member", 11), person(4, "Dee", "member", 12)],
};

test("admins and managers see every team and person; unassigned people are counted", () => {
  const view = orgView(org, { id: 1, role: "admin" });
  assert.equal(view.manage, true);
  assert.equal(view.teams.length, 3);
  assert.equal(view.people.length, 4);
  assert.equal(view.unassigned, 1);
});

test("a member sees only their own team and its people", () => {
  const view = orgView(org, { id: 4, role: "member" });
  assert.equal(view.manage, false);
  assert.deepEqual(view.teams.map((team) => team.name), ["Design"]);
  assert.deepEqual(view.people.map((p) => p.name), ["Dee"]);
  assert.equal(view.unassigned, 0);
});

test("teams come in tree order with their depth, and a hidden parent moves the box up to the entity", () => {
  const all = orgView(org, { id: 1, role: "admin" });
  assert.deepEqual(all.ordered.map(({ team, depth }) => [team.name, depth]), [["Software", 0], ["Platform", 1], ["Design", 0]]);
  const platform = org.teams[1];
  assert.equal(all.parentOf(platform), nodeId.team(10));
  const member = orgView(org, { id: 3, role: "member" });
  assert.equal(member.parentOf(platform), nodeId.entity(1), "Software is hidden from Cy, so Platform hangs from the entity");
});

test("lead and team names resolve, with a dash when there is no lead", () => {
  const view = orgView(org, { id: 1, role: "admin" });
  assert.equal(view.leadOf(org.teams[0]), "Ben");
  assert.equal(view.leadOf(org.teams[2]), "—");
  assert.equal(view.teamName(11), "Platform");
  assert.equal(view.teamName(null), null);
});

test("search matches team names, descriptions, leads and member names or emails", () => {
  const view = (query: string) => orgView(org, { id: 1, role: "admin" }, query);
  const names = (query: string) => org.teams.filter(view(query).teamMatches).map((team) => team.name);
  assert.deepEqual(names("portal"), ["Software"]);
  assert.deepEqual(names("ben"), ["Software"]);
  assert.deepEqual(names("cy@example"), ["Platform"]);
  assert.deepEqual(names("  "), ["Software", "Platform", "Design"]);
  assert.deepEqual(names("nobody"), []);
});
