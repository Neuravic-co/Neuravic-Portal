<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Neuravic Portal: guide for agents

Read this first. It describes the whole application. Working rules are in [CLAUDE.md](CLAUDE.md), detail in
[docs/](docs/README.md).

## What it is

The internal site for Neuravic staff. Every page except the sign-in pages needs an account. It gives each person an
overview, their HR records (PIMS), a tools catalogue, partner benefits, IT tickets, holidays and leave, teams and an org
chart, and an admin area. English and Arabic (right to left), light and dark.

One Next.js 16 / React 19 app, PostgreSQL through `pg` (no ORM), plain CSS. Runs on Vercel or in Docker.

## Layout

| Folder | What it holds |
|---|---|
| `nfe/` | Routes (`app/`), components, styles, `proxy.ts` (CSP nonce). Next runs with this as its directory |
| `nbe/actions/` | Server Actions: every write |
| `nbe/services/` | SQL reads and writes, one file per area |
| `nbe/rules/` | Pure logic: calendar, leave, org chart |
| `nbe/auth/`, `email/`, `data/`, `i18n/`, `utils/` | Sessions and passwords, mail, fixed lists, copy, helpers |
| `database/` | Connection, `schema.ts`, reference data |
| `test/` | `unit`, `integration`, `e2e` |

`nbe/` and `database/` never import from `nfe/`.

## How a request works

- **Read:** a server component calls `requireUser()`, then functions in `nbe/services/`.
- **Write:** a Server Action parses with `nbe/utils/form.ts`, calls `requireUser()`, checks the role, validates, writes
  (in `transaction()` when more than one statement), calls `audit()` if sensitive, then redirects or revalidates.
- **Route handlers** exist only for `/api/health`, contract documents and the medical card.

## Sections

| Route | Data | Who can change it |
|---|---|---|
| `/overview` | alerts, holidays, new benefits | read only |
| `/pims`, `/pims/contract`, `/equipment` | `users`, `contracts`, `devices`, `phone_lines`, `tool_access` | own bio and password; no screen edits contracts or equipment |
| `/pims/civil-status`, `/insurance` | `family_members`, `documents`, `insurance_policies`, `beneficiaries` | admins only, and only their own record |
| `/tools` | `tools` | admins and managers add |
| `/benefits` | `benefits` | seeded, read only |
| `/support` | `tickets` | anyone, own tickets |
| `/calendar` | `leave_requests`, `nbe/data/holidays.ts` (2027) | request: anyone; approve: admin, or the lead of the person's team |
| `/teams` | `entities`, `teams`, `team_members` | admins and managers |
| `/admin` | accounts, `audit_log` | admins only |

## Roles and accounts

`admin`, `manager`, `member`. The first account becomes admin. A person belongs to one team. Leading a team makes a
member a manager. Admins and managers have their own leave approved at once. `account_status = 'blocked'` cannot sign in.

Sessions are random tokens with only the hash stored, 14 days. Passwords use scrypt. Attempts are rate limited in the
database. With `SMTP_HOST` set, accounts confirm their email and can reset passwords. In production, sign-up is closed
until `PORTAL_ALLOWED_EMAIL_DOMAINS` (or open sign-up) is set.

## Database

Tables live in the `portal` schema, created on the first query by `database/schema.ts`. To add a column to an existing
table, add `ALTER TABLE ... ADD COLUMN IF NOT EXISTS` after its `CREATE TABLE`. Dates are ISO text. Uploads (4 MB, PDF,
JPG or PNG, checked by content) are stored in the `files` table. Use bound parameters only.

**Shared database (local setup).** On the owner's machine the portal can use the shared Postgres in the sibling
`database/` folder, outside this repository, through `DATABASE_URL` in `nfe/.env.local`. Triggers installed there copy
`users`, `teams`, `team_members` and `entities` into a `core` schema that other apps read. Renaming or removing the
copied columns breaks those triggers and makes portal writes fail.

## Environment

Next runs from `nfe/`, so `npm run dev` reads env files there, not the root `.env` (Compose uses that one). Without
`DATABASE_URL`, development and tests use `postgres://portal:portal@127.0.0.1:5434/portal`. Variables are listed in
`.env.example`.

## Run and check

```bash
npm install
npm run db:up                  # Postgres on 5434
npm run dev                    # http://localhost:5174
npm run seed:demo              # sample data, development only
npm run lint && npm run typecheck && npm test
npm run build && npm run test:e2e
```

## Rules

- Follow `.claude/skills/` (`clean-code`, `write-tests`, `add-page`); run `npm run skills:sync` after editing one.
- Every visible string goes in both `nbe/i18n/en.ts` and `ar.ts`.
- Check permissions in the Server Action, not only in the page.
- Do not add `loading.tsx`. Call `notFound()` for missing records.
- Never commit `.env*`, `data/` or database dumps.

## Where the docs are out of date

- `docs/pages.md` says uploads are saved in a data folder; they are in the database.
- `docs/roles-and-permissions.md` mentions backing up and downloading the database; no such action exists.
- The `add-page` skill mentions an `addColumn` helper; there is none.
- `docs/security.md` still describes file permissions from the old SQLite database.
