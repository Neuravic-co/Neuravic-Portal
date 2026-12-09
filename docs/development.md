# Development

## Setup

Requirements: Node 22.18 or newer (built-in SQLite and TypeScript test support); `.nvmrc` pins 24.

```bash
npm install
npm run dev          # http://localhost:5174
```

The first run creates `data/portal.db`. The first account you create becomes admin. `npm run seed:demo` fills a
development database with sample people, teams and records (see the README for the demo sign-ins). For email flows start Mailpit
(`npm run docker:mail`) and set `SMTP_HOST=127.0.0.1 SMTP_PORT=1025` in `.env`.

> This project uses a Next.js version with breaking changes. Before changing framework-level code, read the relevant
> guide in `node_modules/next/dist/docs/` and heed deprecation notices (see `CLAUDE.md`).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server on port 5174 |
| `npm run build` / `npm start` | Production build and server |
| `npm run lint` | ESLint (Next config) |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Unit and integration tests with `node --test` (`npm run test:unit`, `npm run test:integration` for one layer) |
| `npm run test:e2e` | Playwright browser tests (needs `npx playwright install chromium` once, and a build first) |
| `npm run seed:demo` | Sample data for a development database; refuses to run in production |
| `npm run docker:up` / `docker:down` | Build and start, or stop, the portal and Mailpit in Docker |
| `npm run docker:mail` | Start only Mailpit, for email flows during `npm run dev` |
| `npm run skills:sync` / `skills:check` | Copy `.claude/skills` to `.codex/skills`, or check they match |
| `npm run db:backup` / `db:restore` | Back up the database now, or restore a backup with the portal stopped (see [deployment.md](deployment.md#backups)) |
| `npm run smoke` | HTTP checks against a running server: health, headers, CSP nonce, redirects |

## Tests

Three layers in `test/`; use the lowest one that can show the behaviour (the `write-tests` skill has the details).

| Layer | Where | Covers |
| --- | --- | --- |
| Unit | `test/unit/leave-rules.test.ts`, `calendar.test.ts` | Leave planning, working days, holidays, regions |
| | `test/unit/org.test.ts` | What each role sees of the org chart, tree order, search |
| | `test/unit/format.test.ts` | Dates, initials, rings, HTML escaping |
| | `test/unit/email-domains.test.ts` | Company email domains |
| | `test/unit/password-hash.test.ts`, `password-policy.test.ts` | Hashing, cost upgrades, policy rules |
| | `test/unit/mail.test.ts`, `roles.test.ts`, `form.test.ts` | Email templates, permissions, form parsing |
| Integration | `test/integration/db.test.ts` | Schema, migrations, transactions, cascades |
| | `test/integration/leaves.test.ts` | Requests, who reviews what, one decision only |
| | `test/integration/support-and-tools.test.ts` | Tickets and the tool catalogue |
| | `test/integration/people.test.ts`, `team.test.ts` | Adding people, teams, what a member sees |
| | `test/integration/email-tokens.test.ts`, `rate-limit.test.ts` | Single-use tokens, limits |
| | `test/integration/backup.test.ts` | Backup is complete and intact, pruning, restore, refusing bad files, safe names |
| | `test/integration/admin.test.ts` | Searching accounts, blocking, forced reset, the audit log filter and paging |
| Browser | `test/e2e/auth.spec.ts` | Sign-up, confirmation and reset emails (read from Mailpit), sign-in, sign-out, themes |
| | `test/e2e/navigation.spec.ts` | Every signed-in page opens, navigation, Arabic and right to left, 404 |
| | `test/e2e/calendar.spec.ts`, `support.spec.ts`, `teams.spec.ts` | Leave requests, tickets, creating teams and adding people |
| | `test/e2e/admin.spec.ts` | Admin hidden from members, blocking and unblocking, the audit log, backing up and downloading |

Unit and integration tests run with `--conditions=react-server` so `server-only` modules import cleanly. Integration
tests each use their own temporary database (`test/integration/support.ts`). Browser tests use
`scripts/e2e-server.mjs` with an empty database on port 5180 and one worker (they share a rate limiter); `auth.spec.ts`
runs first (it is its own Playwright project that the others depend on) and creates the admin account the other specs
sign in with.

## Conventions

- **TypeScript everywhere**, strict. Relative imports inside `nbe/` and `database/` use `.ts` extensions so tests run
  without a bundler. Elsewhere use the aliases `@nfe/*`, `@nbe/*` and `@database`.
- **Frontend and backend stay apart.** `nfe/` renders; `nbe/` decides and stores. `nbe/` never imports from `nfe/`.
- **`import "server-only"`** at the top of anything that touches the database, secrets or cookies.
- **Mutations are Server Actions** in `nbe/actions/`. Pattern: parse with `nbe/utils/form.ts` helpers, check role, validate,
  write (in a `transaction` when needed), `audit()` if sensitive, then `redirect` or `revalidatePath`.
- **Never trust the UI.** Re-check permissions in the action even if the button is hidden.
- **Bound parameters only** in SQL.
- **Copy database rows** (`{ ...row }`) before passing them to client components.
- **Comments say why**, not what. Keep user-facing copy short and plain.
- **Tokens, not colours**: see [design-system.md](design-system.md).
- **Copy in both languages.** Every string a person sees lives in `nbe/i18n/en.ts` and `nbe/i18n/ar.ts`; the types make
  a key missing from Arabic a compile error.
- **State in the URL.** Tabs, filters and selections are query parameters or routes, not client state.
- Formatting follows `.editorconfig`.

## How to add things

### A new page

1. Create `nfe/app/<section>/<name>/page.tsx`. Call `requireUser()` at the top (directly or through the section's header
   component); a new section also needs a `layout.tsx` that re-exports `@nfe/components/layout/portal-layout`.
2. For a new section, add it to `SECTIONS` in `nfe/components/layout/main-nav.tsx` and `nav` in both dictionaries.
3. Reuse the classes in `nfe/styles/ui.css`; put section-only styles in `nfe/styles/<section>.css` and import it from
   `nfe/app/globals.css`.
4. Document it in [pages.md](pages.md).

### A new table or column

See [Migrations](data-model.md#migrations). Add a test.

### A new holiday or toolkit entry

Edit the typed lists in `nbe/data/holidays.ts` or `nbe/data/it-toolkit.ts`. Holidays that depend on the moon
sighting are marked as expected. Tools are added from `/tools/new` by an admin or manager.

### A new setting

Read `process.env.X` in server code, add it to `.env.example` with a comment, and to
[deployment.md](deployment.md).

## Workflow

Branch from `main`, open a pull request, let CI pass (lint, types, tests, build, browser tests, audit, scans), merge.
Dependabot PRs follow the same path. Releases are `v*.*.*` tags, which publish an image.

## Repository hygiene

Never commit `.env*` (except `.env.example`), `data/`, `*.db`, `*.log`, build output (`.next/`, `out/`,
`playwright-report/`, `test-results/`), editor settings (except `.vscode/extensions.json`) or `node_modules/`. All are
git-ignored. `next-env.d.ts` is regenerated by `next dev` and is also ignored.
