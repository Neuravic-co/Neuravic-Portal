import assert from "node:assert/strict";
import { test } from "node:test";
import { addUser, withTemporaryDatabase } from "./support.ts";

withTemporaryDatabase("support");
const { closeTicket, createTicket, listTickets, ticketRef } = await import("../../nbe/services/tickets.ts");
const { addTool, listTools, toolExists } = await import("../../nbe/services/tools.ts");

const ada = await addUser("Ada", "admin");
const ben = await addUser("Ben");

test("tickets are listed newest first and only to their owner", async () => {
  const first = await createTicket(ada, { category: "access", priority: "normal", subject: "VPN", details: "" });
  const second = await createTicket(ada, { category: "hardware", priority: "urgent", subject: "Laptop", details: "Screen is cracked" });
  assert.deepEqual((await listTickets(ada)).map((ticket) => ticket.id), [second, first]);
  assert.equal((await listTickets(ben)).length, 0);
  assert.equal((await listTickets(ada))[0].status, "open");
  assert.equal(ticketRef(first), `IT-${first}`);
});

test("a person can close their own ticket but not someone else's", async () => {
  const mine = await createTicket(ben, { category: "software", priority: "low", subject: "Editor", details: "" });
  await closeTicket(ada, mine);
  assert.equal((await listTickets(ben))[0].status, "open");
  await closeTicket(ben, mine);
  assert.equal((await listTickets(ben))[0].status, "done");
});

test("a ticket with an unknown category or priority is rejected by the database", async () => {
  await assert.rejects(createTicket(ada, { category: "nonsense" as never, priority: "low", subject: "x", details: "" }));
  await assert.rejects(createTicket(ada, { category: "other", priority: "nonsense" as never, subject: "x", details: "" }));
});

test("the tool catalogue is seeded and a new tool is added once, ignoring case", async () => {
  const before = (await listTools()).length;
  assert.ok(before > 0, "reference tools are seeded");
  assert.equal(await toolExists("Brand New Tool"), false);
  await addTool({ name: "Brand New Tool", kind: "open", group: "other", category_en: "Testing", category_ar: "اختبار", licence: "MIT", url: "https://example.com" }, ada, "2027-01-04");
  assert.equal(await toolExists("brand new tool"), true);
  const added = (await listTools()).find((tool) => tool.name === "Brand New Tool")!;
  assert.equal(added.added_by, ada);
  assert.equal(added.added_on, "2027-01-04");
  assert.equal((await listTools()).length, before + 1);
  await assert.rejects(addTool({ ...added, name: "BRAND NEW TOOL" }, ada, "2027-01-05"), /unique|constraint/i);
});
