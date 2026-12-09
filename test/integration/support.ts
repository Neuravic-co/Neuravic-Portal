// Shared setup for the integration tests: a throwaway database file and a few helpers to fill it.
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

/** Points the portal at a fresh database. Call before importing anything from `database/`. */
export function withTemporaryDatabase(name: string) {
  process.env.PORTAL_DB_PATH = join(mkdtempSync(join(tmpdir(), `portal-${name}-`)), `${name}.db`);
}

type Database = { prepare(sql: string): { run(...values: unknown[]): { lastInsertRowid: number | bigint } } };

/** Inserts a person with the given role and returns their id. */
export function addUser(database: Database, name: string, role: "admin" | "manager" | "member" = "member") {
  const email = `${name.toLowerCase()}@example.com`;
  const result = database.prepare("INSERT INTO users (employee_id, full_name, email, password_hash, role) VALUES (?, ?, ?, 'x', ?)").run(`NV-${name}`, name, email, role);
  return Number(result.lastInsertRowid);
}
