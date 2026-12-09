# Architecture

## Stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js 16 (App Router), React 19 | `output: "standalone"` for a small Docker image. This Next.js has breaking changes; see `CLAUDE.md` and `node_modules/next/dist/docs/` before changing framework-level code. |
| Language | TypeScript 6 | Strict; checked with `npm run typecheck`. |
| Data | SQLite via built-in `node:sqlite` | No ORM, no driver dependency. Needs Node 22.18 or newer. |
| Styling | Hand-written CSS in `nfe/styles/`, imported by `nfe/app/globals.css` | No CSS framework. Tokens are CSS custom properties. |
| Icons | Inline SVG paths (`nfe/components/ui/icon.tsx`); brand logos from `simple-icons` | No icon library. |
| Fonts | `next/font/google`: Inter, Space Grotesk, Noto Sans Arabic | Self-hosted at build time, so the CSP allows fonts from `'self'` only. |
| Email | `nodemailer` | Optional; enabled by `SMTP_HOST`. |
| Tests | `node --test` (unit and integration), Playwright (browser) | See [development.md](development.md). |

## Folder layout

```
nfe/                 Frontend: the Next.js app
  app/               Routes only; one folder per URL, no route groups
    login/ signup/ … Public pages (sign-in, sign-up, email confirmation, password reset)
    overview/ pims/ tools/ benefits/ support/ calendar/ teams/
                     Signed-in sections; each has a layout.tsx that wraps it in the portal shell
    api/             Route handlers: health, contract documents, medical card
    globals.css      Imports the files in nfe/styles/ in order
    layout.tsx       Root layout: fonts, language and direction, theme cookie
  components/
    layout/          Portal shell: header, navigation, account menu, footer, sign-in layout
    ui/              Shared pieces: form fields, segmented tabs, icons, logo tiles, progress ring
    auth/ overview/ pims/ tools/ support/ calendar/ teams/
                     Components used by one section
  i18n/provider.tsx  Hands the dictionary and preferences to client components
  styles/            tokens, base, ui, layout, then one file per section
  public/            Static files (logo)
  proxy.ts           Per-request Content Security Policy with a nonce
  next.config.ts     Standalone output, security headers, repository root for tracing
  instrumentation.ts Starts the automatic database backups when the server starts
nbe/                 Backend: everything that runs on the server
  actions/           Server Actions, one file per area (auth, email, profile, pims, tools, support, leaves, teams)
  auth/              Sessions, password hashing and policy, roles, rate limits, email tokens
  email/             Mail sending and the three templates
  services/          Database reads and writes per area (profile, leaves, teams, tickets, audit, …)
  rules/             Plain logic: calendar, leave rules, org chart views
  data/              Fixed lists: holidays, IT toolkit, external portals, contract documents, brand logos
  i18n/              English and Arabic copy, and the server-side helpers
  utils/             Form parsing and formatting
database/            SQLite connection, schema and migrations, reference data, backup and restore
test/
  unit/              Tests of pure logic (node --test)
  integration/       Services against a temporary SQLite database (node --test)
  e2e/               Playwright browser tests, with helpers in e2e/support/
  playwright.config.ts
deployment/          Dockerfile and docker-compose.yml (portal + Mailpit)
scripts/             seed-demo.ts, smoke.mjs, e2e-server.mjs
docs/                This documentation
.claude/skills/      Project skills for Claude Code: clean-code, write-tests, add-page
.codex/skills/       The same skills for Codex (copied by npm run skills:sync)
.github/             CI, CD, CodeQL, Dependabot, SECURITY.md
```

Every signed-in page calls `requireUser()` itself (or through its section header), so a page cannot be reached
without a session. The section `layout.tsx` files only add the portal shell.

## Request flow

```mermaid
flowchart LR
  B[Browser] --> P[nfe/proxy.ts<br/>CSP + nonce]
  P --> R{Public page?}
  R -->|yes| A[Sign-in pages]
  R -->|no| L[page: requireUser]
  L -->|no session| X[redirect /login]
  L -->|session| S[Server component<br/>reads SQLite]
  S --> C[Client components<br/>forms, org chart]
  C -->|Server Action| ACT[nbe/actions/*<br/>validate, authorise, write]
  ACT --> DB[(SQLite)]
  S --> DB
```

- **Reads** happen in server components, directly through `nbe/services/*` functions that run SQL.
- **Writes** are Server Actions (`"use server"`). Each one parses the form with helpers in `nbe/utils/form.ts`, checks the
  caller's role, validates input, writes inside a transaction where more than one statement is involved, records an
  audit entry for sensitive changes, then redirects or revalidates.
- **Forms** use `useActionState` with a `FormState` (`error`, `success`, `fieldErrors`, `values`) so a failed submit
  keeps what the person typed.
- Pages are rendered per request (they read the session cookie), which is also what lets the CSP nonce work.

## Rendering and client code

Most of the UI is server-rendered, and navigation state (tabs, filters, the calendar month, search) lives in the URL,
so pages work without JavaScript. Client components are limited to what needs the browser: forms that preview or
validate as you type (leave and sick-leave requests, tickets), the account menu, the live clock on the overview and
the draggable org chart. Data passed to them is copied to plain objects because `node:sqlite` rows have no prototype
and React cannot serialise them.

## Key decisions

| Decision | Why | Trade-off |
| --- | --- | --- |
| SQLite in the app process | One file to back up, no database server, trivial local setup | Needs a writable disk and a single instance; not for serverless |
| `node:sqlite` instead of an ORM | Fewer dependencies, SQL is visible and bound-parameter only | Hand-written queries and migrations |
| Sessions in the database | Can revoke any session (password change signs out others) | One query per request, cached for the request with `cache()` |
| Rate limits in the database | Survive restarts; shared by every process on the same file | Writes on every attempt, swept periodically and capped at 50,000 rows |
| Fixed content in `nbe/data/` | Reviewable, typed, no CMS to run | A content change is a code change |
| Hand-written CSS with tokens | Matches the main site exactly; small payload | No utility classes; discipline needed to reuse tokens |
| CSP via `nfe/proxy.ts` | A fresh nonce per request blocks injected scripts | Pages cannot be statically cached |
| First account becomes admin | Someone must hand out roles on a new install | Sign-up is closed in production until configured so a stranger cannot claim it |

## Configuration surface

All behaviour switches are environment variables, listed in `.env.example` and explained in
[deployment.md](deployment.md). There is no admin settings screen.
