/** The local database from `npm run db:up`. Used only outside production, when DATABASE_URL is not set. */
const LOCAL_URL = "postgres://portal:portal@127.0.0.1:5434/portal";
const SCHEMA_NAME = /^[a-z_][a-z0-9_]{0,62}$/;

/**
 * Where the database is. The direct (unpooled) address wins: the portal picks its schema when it connects, which a
 * connection pooler in transaction mode does not allow.
 */
export function databaseUrl() {
  const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
  if (url) return url;
  if (process.env.NODE_ENV === "production") throw new Error("DATABASE_URL is not set");
  return LOCAL_URL;
}

/**
 * The Postgres schema holding every portal table (PORTAL_DB_SCHEMA, default "portal"). It keeps them apart from
 * anything else in the same database, such as the website's tables.
 */
export function databaseSchema() {
  const name = process.env.PORTAL_DB_SCHEMA || "portal";
  // The name goes into SQL as an identifier, which cannot be a bound parameter.
  if (!SCHEMA_NAME.test(name)) throw new Error(`PORTAL_DB_SCHEMA is not a valid schema name: ${name}`);
  return name;
}
