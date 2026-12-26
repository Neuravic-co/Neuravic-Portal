import assert from "node:assert/strict";
import { test } from "node:test";
import { addUser, withTemporaryDatabase } from "./support.ts";

withTemporaryDatabase("tokens");
const { query, run } = await import("../../database/index.ts");
const { consumeToken, createToken, findToken } = await import("../../nbe/auth/email-tokens.ts");

const userId = await addUser("Tia");

test("a token is found for its own purpose and user, and only the hash is stored", async () => {
  const token = await createToken(userId, "reset");
  assert.equal(await findToken(token, "reset"), userId);
  assert.equal(await findToken(token, "verify"), null);
  const stored = await query<{ token_hash: string }>("SELECT token_hash FROM email_tokens");
  assert.ok(stored.every((row) => row.token_hash !== token));
});

test("a token works once", async () => {
  const token = await createToken(userId, "verify");
  assert.equal(await consumeToken(token, "verify"), userId);
  assert.equal(await consumeToken(token, "verify"), null);
  assert.equal(await findToken(token, "verify"), null);
});

test("a new token replaces the older one of the same kind", async () => {
  const first = await createToken(userId, "reset");
  const second = await createToken(userId, "reset");
  assert.equal(await findToken(first, "reset"), null);
  assert.equal(await findToken(second, "reset"), userId);
});

test("expired, empty, oversized and made-up tokens are refused", async () => {
  const token = await createToken(userId, "reset");
  await run("UPDATE email_tokens SET expires_at = $1", [Date.now() - 1]);
  assert.equal(await findToken(token, "reset"), null);
  assert.equal(await consumeToken("", "reset"), null);
  assert.equal(await consumeToken("x".repeat(500), "reset"), null);
  assert.equal(await consumeToken("not-a-real-token", "reset"), null);
});

test("deleting the user removes their tokens", async () => {
  const token = await createToken(userId, "verify");
  await run("DELETE FROM users WHERE id = $1", [userId]);
  assert.equal(await findToken(token, "verify"), null);
});
