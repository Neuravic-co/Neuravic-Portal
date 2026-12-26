import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { one, run, transaction } from "../../database/index.ts";

export type TokenPurpose = "verify" | "reset";

/** How long each kind of link works. Reset links are short-lived because they grant account access. */
const LIFETIME_MS: Record<TokenPurpose, number> = {
  verify: 24 * 60 * 60 * 1000,
  reset: 60 * 60 * 1000,
};

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

/** Makes a single-use link token. Only its SHA-256 is stored, and any older token of the same kind is dropped. */
export async function createToken(userId: number, purpose: TokenPurpose) {
  const token = randomBytes(32).toString("base64url");
  await transaction(async () => {
    await run("DELETE FROM email_tokens WHERE expires_at < $1", [Date.now()]);
    await run("DELETE FROM email_tokens WHERE user_id = $1 AND purpose = $2", [userId, purpose]);
    await run("INSERT INTO email_tokens (token_hash, user_id, purpose, expires_at) VALUES ($1, $2, $3, $4)", [
      hashToken(token),
      userId,
      purpose,
      Date.now() + LIFETIME_MS[purpose],
    ]);
  });
  return token;
}

const isPlausible = (token: string) => token.length > 0 && token.length <= 100;

/** Who a token belongs to, without using it up. Null if it is unknown, expired or for another purpose. */
export async function findToken(token: string, purpose: TokenPurpose) {
  if (!isPlausible(token)) return null;
  const row = await one<{ user_id: number }>(
    "SELECT user_id FROM email_tokens WHERE token_hash = $1 AND purpose = $2 AND expires_at > $3",
    [hashToken(token), purpose, Date.now()],
  );
  return row?.user_id ?? null;
}

/** Uses a token up. Returns the user id once, and null for every later attempt, so a link works only one time. */
export async function consumeToken(token: string, purpose: TokenPurpose) {
  if (!isPlausible(token)) return null;
  // Deleting and reading in one statement means two clicks at the same moment cannot both succeed.
  const row = await one<{ user_id: number }>(
    "DELETE FROM email_tokens WHERE token_hash = $1 AND purpose = $2 AND expires_at > $3 RETURNING user_id",
    [hashToken(token), purpose, Date.now()],
  );
  return row?.user_id ?? null;
}
