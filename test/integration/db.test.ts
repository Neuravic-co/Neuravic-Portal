import assert from "node:assert/strict";
import { test } from "node:test";
import { addUser, withTemporaryDatabase } from "./support.ts";

withTemporaryDatabase("db");
const { databaseReady, isDuplicate, one, query, run, transaction } = await import("../../database/index.ts");
const { audit } = await import("../../nbe/services/audit.ts");

const userByEmail = (email: string) => one("SELECT 1 FROM users WHERE email = $1", [email]);

test("the tables are created in the portal's own schema and the database reports ready", async () => {
  const tables = (await query<{ table_name: string }>("SELECT table_name FROM information_schema.tables WHERE table_schema = current_schema()")).map((t) => t.table_name);
  for (const name of ["users", "sessions", "entities", "teams", "team_members", "audit_log", "files"]) assert.ok(tables.includes(name), name);
  assert.equal((await one<{ schema: string }>("SELECT current_schema() AS schema"))?.schema, process.env.PORTAL_DB_SCHEMA);
  assert.equal(await databaseReady(), true);
});

test("foreign keys are enforced", async () => {
  await assert.rejects(run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('t', 9999, 1)"), /foreign key/i);
});

test("emails are unique, and the error is recognised as a duplicate", async () => {
  await addUser("Dup");
  await assert.rejects(addUser("Dup"), (error) => isDuplicate(error));
});

test("a transaction commits on success and rolls back on error", async () => {
  await transaction(() => addUser("Kept"));
  assert.ok(await userByEmail("kept@example.com"));
  await assert.rejects(
    transaction(async () => {
      await addUser("Lost");
      throw new Error("boom");
    }),
    /boom/,
  );
  assert.equal(await userByEmail("lost@example.com"), undefined);
});

test("a transaction inside another one is undone with it", async () => {
  await assert.rejects(
    transaction(async () => {
      await transaction(() => addUser("Inner"));
      throw new Error("outer failed");
    }),
    /outer failed/,
  );
  assert.equal(await userByEmail("inner@example.com"), undefined);
});

test("deleting a user removes their sessions, memberships and files but keeps teams", async () => {
  const user = await addUser("Cascade");
  const { id: team } = (await one<{ id: number }>("INSERT INTO teams (name, lead_id) VALUES ('Cascade', $1) RETURNING id", [user]))!;
  await run("INSERT INTO team_members (team_id, user_id) VALUES ($1, $2)", [team, user]);
  await run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ('s', $1, 1)", [user]);
  await run("INSERT INTO files (stored_name, user_id, content) VALUES ('f.pdf', $1, $2)", [user, Buffer.from("x")]);
  await run("DELETE FROM users WHERE id = $1", [user]);
  assert.equal(await one("SELECT 1 FROM sessions WHERE token_hash = 's'"), undefined);
  assert.equal(await one("SELECT 1 FROM team_members WHERE team_id = $1", [team]), undefined);
  assert.equal(await one("SELECT 1 FROM files WHERE stored_name = 'f.pdf'"), undefined);
  assert.equal((await one<{ lead_id: number | null }>("SELECT lead_id FROM teams WHERE id = $1", [team]))?.lead_id, null);
});

test("audit rows are written and long details are cut", async () => {
  await audit({ id: await addUser("Auditor"), email: "a@b.co" }, "person.moved", "x".repeat(1000));
  const row = (await one<{ action: string; actor_email: string; detail: string }>("SELECT action, actor_email, detail FROM audit_log ORDER BY id DESC LIMIT 1"))!;
  assert.equal(row.action, "person.moved");
  assert.equal(row.actor_email, "a@b.co");
  assert.equal(row.detail.length, 300);
});
