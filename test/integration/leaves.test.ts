import assert from "node:assert/strict";
import { test } from "node:test";
import { addUser, withTemporaryDatabase } from "./support.ts";

withTemporaryDatabase("leaves");
const { createLeave, decideLeave, deleteLeave, findLeave, listLeaves, listPendingFor } = await import("../../nbe/services/leaves.ts");
const { createTeam, movePerson } = await import("../../nbe/services/teams.ts");
const { planLeave, takenDays, usedByType } = await import("../../nbe/rules/leave-rules.ts");

const admin = await addUser("Ada", "admin");
const lead = await addUser("Lena", "manager");
const other = await addUser("Otto", "manager");
const worker = await addUser("Wes");
const stranger = await addUser("Sam");

const team = await createTeam({ name: "Leave Team", description: "", entityId: null, parentId: null, leadId: lead }, admin);
await movePerson(worker, team);

const ask = async (userId: number, start: string, count = 1, status: "pending" | "approved" = "pending") => {
  const plan = planLeave({ type: "annual", part: "full", start, count }, new Set(), 0);
  await createLeave(userId, { type: "annual", part: "full", days: plan.days, amount: plan.amount, note: "", certificate: "", status });
  return (await listLeaves(userId)).at(-1)!;
};

test("a request is stored with its days and listed for the person who made it", async () => {
  const request = await ask(worker, "2027-01-04", 3);
  assert.deepEqual(request.days, ["2027-01-04", "2027-01-05", "2027-01-06"]);
  assert.equal(request.status, "pending");
  assert.equal(request.person, "Wes");
  assert.equal((await listLeaves(stranger)).length, 0);
  assert.equal((await findLeave(request.id))?.amount, 3);
  assert.equal(await findLeave(9999), null);
});

test("admins see everyone else's pending requests; a manager only sees their team's; members see none", async () => {
  const forAdmin = await listPendingFor({ id: admin, role: "admin" });
  assert.ok(forAdmin.some((request) => request.user_id === worker));
  assert.ok((await listPendingFor({ id: lead, role: "manager" })).some((request) => request.user_id === worker));
  assert.equal((await listPendingFor({ id: other, role: "manager" })).length, 0, "a manager who leads nobody sees nothing");
  assert.equal((await listPendingFor({ id: worker, role: "member" })).length, 0);
});

test("nobody sees their own request in their review list", async () => {
  await ask(lead, "2027-02-01");
  assert.ok(!(await listPendingFor({ id: lead, role: "manager" })).some((request) => request.user_id === lead));
});

test("a decision applies once: an approved request cannot be turned into a rejection", async () => {
  const request = await ask(worker, "2027-03-01");
  await decideLeave(request.id, "approved", lead);
  assert.equal((await findLeave(request.id))?.status, "approved");
  await decideLeave(request.id, "rejected", admin);
  assert.equal((await findLeave(request.id))?.status, "approved");
  assert.ok(!(await listPendingFor({ id: admin, role: "admin" })).some((pending) => pending.id === request.id));
});

test("rejected requests free the days and stop counting against the allowance", async () => {
  const request = await ask(stranger, "2027-04-05", 2);
  assert.equal(usedByType(await listLeaves(stranger)).annual, 2);
  await decideLeave(request.id, "rejected", admin);
  assert.equal(usedByType(await listLeaves(stranger)).annual, 0);
  assert.equal(takenDays(await listLeaves(stranger)).size, 0);
});

test("a deleted request is gone", async () => {
  const request = await ask(stranger, "2027-05-04");
  await deleteLeave(request.id);
  assert.equal(await findLeave(request.id), null);
});
