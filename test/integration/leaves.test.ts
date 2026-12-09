import assert from "node:assert/strict";
import { test } from "node:test";
import { addUser, withTemporaryDatabase } from "./support.ts";

withTemporaryDatabase("leaves");
const { db } = await import("../../database/index.ts");
const { createLeave, decideLeave, deleteLeave, findLeave, listLeaves, listPendingFor } = await import("../../nbe/services/leaves.ts");
const { addToTeam, createTeam } = await import("../../nbe/services/teams.ts");
const { planLeave, takenDays, usedByType } = await import("../../nbe/rules/leave-rules.ts");

const admin = addUser(db(), "Ada", "admin");
const lead = addUser(db(), "Lena", "manager");
const other = addUser(db(), "Otto", "manager");
const worker = addUser(db(), "Wes");
const stranger = addUser(db(), "Sam");

const team = createTeam({ name: "Leave Team", description: "", entityId: null, parentId: null, leadId: lead }, admin);
addToTeam(worker, team);

const ask = (userId: number, start: string, count = 1, status: "pending" | "approved" = "pending") => {
  const plan = planLeave({ type: "annual", part: "full", start, count }, new Set(), 0);
  createLeave(userId, { type: "annual", part: "full", days: plan.days, amount: plan.amount, note: "", certificate: "", status });
  return listLeaves(userId).at(-1)!;
};

test("a request is stored with its days and listed for the person who made it", () => {
  const request = ask(worker, "2027-01-04", 3);
  assert.deepEqual(request.days, ["2027-01-04", "2027-01-05", "2027-01-06"]);
  assert.equal(request.status, "pending");
  assert.equal(request.person, "Wes");
  assert.equal(listLeaves(stranger).length, 0);
  assert.equal(findLeave(request.id)?.amount, 3);
  assert.equal(findLeave(9999), null);
});

test("admins see everyone else's pending requests; a manager only sees their team's; members see none", () => {
  const forAdmin = listPendingFor({ id: admin, role: "admin" });
  assert.ok(forAdmin.some((request) => request.user_id === worker));
  assert.ok(listPendingFor({ id: lead, role: "manager" }).some((request) => request.user_id === worker));
  assert.equal(listPendingFor({ id: other, role: "manager" }).length, 0, "a manager who leads nobody sees nothing");
  assert.equal(listPendingFor({ id: worker, role: "member" }).length, 0);
});

test("nobody sees their own request in their review list", () => {
  ask(lead, "2027-02-01");
  assert.ok(!listPendingFor({ id: lead, role: "manager" }).some((request) => request.user_id === lead));
});

test("a decision applies once: an approved request cannot be turned into a rejection", () => {
  const request = ask(worker, "2027-03-01");
  decideLeave(request.id, "approved", lead);
  assert.equal(findLeave(request.id)?.status, "approved");
  decideLeave(request.id, "rejected", admin);
  assert.equal(findLeave(request.id)?.status, "approved");
  assert.ok(!listPendingFor({ id: admin, role: "admin" }).some((pending) => pending.id === request.id));
});

test("rejected requests free the days and stop counting against the allowance", () => {
  const request = ask(stranger, "2027-04-05", 2);
  assert.equal(usedByType(listLeaves(stranger)).annual, 2);
  decideLeave(request.id, "rejected", admin);
  assert.equal(usedByType(listLeaves(stranger)).annual, 0);
  assert.equal(takenDays(listLeaves(stranger)).size, 0);
});

test("a deleted request is gone", () => {
  const request = ask(stranger, "2027-05-04");
  deleteLeave(request.id);
  assert.equal(findLeave(request.id), null);
});
