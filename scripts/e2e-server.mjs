// Starts the production server on a fresh, throwaway database schema for the browser tests. Needs Postgres:
// `npm run db:up`, or point DATABASE_URL somewhere else.
import { spawn } from "node:child_process";
import pg from "pg";

const SCHEMA = "portal_e2e";
const databaseUrl = process.env.DATABASE_URL || "postgres://portal:portal@127.0.0.1:5434/portal";

const client = new pg.Client({ connectionString: databaseUrl });
await client.connect();
await client.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
await client.end();

const port = process.env.E2E_PORT ?? "5180";
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "nfe", "-p", port], {
  stdio: "inherit",
  env: {
    ...process.env,
    DATABASE_URL: databaseUrl,
    DATABASE_URL_UNPOOLED: "",
    PORTAL_DB_SCHEMA: SCHEMA,
    PORTAL_TRUST_PROXY: "",
    PORTAL_ALLOWED_EMAIL_DOMAINS: "neuravic.test",
    // Links in emails point back at this server. SMTP_HOST (set by CI for the Mailpit test mail server) turns mail on;
    // without it accounts are trusted on sign-up, which production only allows when this flag says so.
    PORTAL_BASE_URL: `http://localhost:${port}`,
    PORTAL_ALLOW_UNVERIFIED_EMAIL: process.env.SMTP_HOST ? "" : "true",
    NODE_ENV: "production",
  },
});
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => server.kill(signal));
server.on("exit", (code) => process.exit(code ?? 0));
