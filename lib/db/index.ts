import "server-only";
import { chmodSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { migrate, SCHEMA } from "./schema.ts";
import { seedReferenceData } from "./seed.ts";

export type UserRow = {
  id: number;
  employee_id: string;
  full_name: string;
  email: string;
  password_hash: string;
  job_title: string;
  department: string;
  office: string;
  phone: string;
  start_date: string;
  bio: string;
  role: string;
  created_at: string;
  last_login_at: string | null;
  email_verified_at: string | null;
  dob: string;
  nationality: string;
  languages: string;
  marital_status: string;
  personal_email: string;
  address: string;
  emergency_contact: string;
  work_phone: string;
  account_status: string;
  password_changed_at: string | null;
};

export type EntityRow = {
  id: number;
  name: string;
  description: string;
  created_at: string;
};

export type TeamRow = {
  id: number;
  entity_id: number | null;
  parent_id: number | null;
  name: string;
  description: string;
  lead_id: number | null;
  created_by: number | null;
  created_at: string;
};

const globalForDb = globalThis as unknown as { portalDb?: DatabaseSync };

function databaseFile() {
  const configured = process.env.PORTAL_DB_PATH;
  return configured ? resolve(/*turbopackIgnore: true*/ configured) : join(process.cwd(), "data", "portal.db");
}

/** The folder holding the database; uploaded files are kept beside it. */
export const dataDirectory = () => dirname(databaseFile());

/** One SQLite file, opened once per server process. Set PORTAL_DB_PATH to move it. */
export function db() {
  if (!globalForDb.portalDb) {
    const file = databaseFile();
    // The database holds password hashes, so keep it readable by the server's own user only.
    mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
    const database = new DatabaseSync(file);
    database.exec(`
      PRAGMA journal_mode = WAL;
      PRAGMA synchronous = NORMAL;
      PRAGMA foreign_keys = ON;
      PRAGMA busy_timeout = 5000;
      PRAGMA trusted_schema = OFF;
      PRAGMA secure_delete = ON;
    `);
    database.exec(SCHEMA);
    migrate(database);
    seedReferenceData(database);
    try {
      chmodSync(file, 0o600);
    } catch {
      // Windows and some mounted volumes do not support POSIX modes; the folder is already git-ignored.
    }
    globalForDb.portalDb = database;
  }
  return globalForDb.portalDb;
}

/** Runs `work` as one atomic unit: everything is saved together, or nothing is if it throws. */
export function transaction<T>(work: () => T): T {
  const database = db();
  database.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    database.exec("COMMIT");
    return result;
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
}

/** node:sqlite rows have no prototype, which React cannot send to client components, so copy them. */
export const plain = <T,>(rows: unknown[]) => rows.map((row) => ({ ...(row as object) }) as T);

/** A cheap query that proves the database can be opened and read. Used by the health check. */
export function databaseReady() {
  try {
    return db().prepare("SELECT 1 AS ok").get() !== undefined;
  } catch {
    return false;
  }
}
