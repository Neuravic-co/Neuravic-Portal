import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import pg from "pg";
import { databaseSchema, databaseUrl } from "./config.ts";
import { SCHEMA } from "./schema.ts";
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

// COUNT(*) and millisecond timestamps are 64-bit, which `pg` returns as text unless told otherwise. All of them fit a number.
pg.types.setTypeParser(pg.types.builtins.INT8, Number);

const POOL_SIZE = 5;
/** Any fixed number: servers starting at the same moment take turns creating the tables. */
const SETUP_LOCK = 7_263_419;

const globalForDb = globalThis as unknown as { portalPool?: pg.Pool; portalSetup?: Promise<void> };
const openTransaction = new AsyncLocalStorage<pg.PoolClient>();

function pool() {
  if (!globalForDb.portalPool) {
    globalForDb.portalPool = new pg.Pool({
      connectionString: databaseUrl(),
      options: `-c search_path=${databaseSchema()}`,
      max: POOL_SIZE,
      connectionTimeoutMillis: 10_000,
      idleTimeoutMillis: 10_000,
      // Lets scripts and tests exit once their queries are done.
      allowExitOnIdle: true,
    });
    // An idle connection the server dropped is replaced on the next query; without a listener it would crash Node.
    globalForDb.portalPool.on("error", (error) => console.error("database connection lost", error));
  }
  return globalForDb.portalPool;
}

async function inTransaction<T>(work: (client: pg.PoolClient) => Promise<T>) {
  const client = await pool().connect();
  try {
    await client.query("BEGIN");
    const result = await work(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK").catch(() => undefined);
    throw error;
  } finally {
    client.release();
  }
}

/** Creates the schema, its tables and the reference data. Safe to repeat: it only adds what is missing. */
function setUp() {
  return inTransaction(async (client) => {
    await client.query("SELECT pg_advisory_xact_lock($1)", [SETUP_LOCK]);
    await client.query(`CREATE SCHEMA IF NOT EXISTS ${databaseSchema()}`);
    await client.query(SCHEMA);
    await seedReferenceData(client);
  });
}

/** Sets the database up once per server process; a failed attempt is tried again by the next query. */
function ready() {
  globalForDb.portalSetup ??= setUp().catch((error: unknown) => {
    globalForDb.portalSetup = undefined;
    throw error;
  });
  return globalForDb.portalSetup;
}

async function execute(sql: string, values: unknown[]) {
  const client = openTransaction.getStore();
  if (client) return client.query(sql, values);
  await ready();
  return pool().query(sql, values);
}

/** Every row a statement returns. Pass values as $1, $2 …; never build them into the SQL. */
export async function query<T>(sql: string, values: unknown[] = []) {
  return (await execute(sql, values)).rows as T[];
}

/** The first row, or undefined when there is none. */
export async function one<T>(sql: string, values: unknown[] = []) {
  return (await query<T>(sql, values))[0] as T | undefined;
}

/** Runs a statement and returns how many rows it changed. */
export async function run(sql: string, values: unknown[] = []) {
  return (await execute(sql, values)).rowCount ?? 0;
}

/**
 * Runs `work` as one atomic unit: everything is saved together, or nothing is if it throws. Queries made inside it,
 * including by other functions, join it. Await them one at a time, because they share a connection.
 */
export async function transaction<T>(work: () => Promise<T>): Promise<T> {
  if (openTransaction.getStore()) return work();
  await ready();
  return inTransaction((client) => openTransaction.run(client, work));
}

/** Makes other transactions asking for the same name wait until this one ends. Only meaningful inside `transaction`. */
export async function lock(name: string) {
  await query("SELECT pg_advisory_xact_lock(hashtext($1))", [`${databaseSchema()}:${name}`]);
}

/** True when an error means a row with the same unique value already exists. */
export const isDuplicate = (error: unknown) => (error as { code?: string } | null)?.code === "23505";

/** A cheap query that proves the database can be reached. Used by the health check. */
export async function databaseReady() {
  try {
    return (await one("SELECT 1 AS ok")) !== undefined;
  } catch (error) {
    console.error("database is not reachable", error);
    return false;
  }
}

/** Closes every connection. For scripts and tests; the server keeps its pool for as long as it runs. */
export async function closeDatabase() {
  await globalForDb.portalPool?.end();
  globalForDb.portalPool = undefined;
  globalForDb.portalSetup = undefined;
}
