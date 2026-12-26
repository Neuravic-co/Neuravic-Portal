// Shared setup for the integration tests: a throwaway schema in the local database and a few helpers to fill it.
// Needs Postgres: `npm run db:up`, or point DATABASE_URL somewhere else.
import { randomBytes } from "node:crypto";
import { after } from "node:test";

/**
 * Points the portal at a fresh schema of its own, and drops it when the file's tests are done. Call before importing
 * anything from `database/`.
 */
export function withTemporaryDatabase(name: string) {
  const schema = `test_${name}_${randomBytes(4).toString("hex")}`;
  process.env.PORTAL_DB_SCHEMA = schema;
  after(async () => {
    const { closeDatabase, run } = await import("../../database/index.ts");
    await run(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
    await closeDatabase();
  });
}

/** Inserts a person with the given role and returns their id. */
export async function addUser(name: string, role: "admin" | "manager" | "member" = "member") {
  const { one } = await import("../../database/index.ts");
  const row = await one<{ id: number }>(
    "INSERT INTO users (employee_id, full_name, email, password_hash, role) VALUES ($1, $2, $3, 'x', $4) RETURNING id",
    [`NV-${name}`, name, `${name.toLowerCase()}@example.com`, role],
  );
  return row!.id;
}
