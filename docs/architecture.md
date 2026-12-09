# Architecture

## Stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js 16 (App Router), React 19 | `output: "standalone"` for a small Docker image. This Next.js has breaking changes; see `AGENTS.md` and `node_modules/next/dist/docs/` before changing framework-level code. |
| Language | TypeScript 6 | Strict; checked with `npm run typecheck`. |
| Data | SQLite via built-in `node:sqlite` | No ORM, no driver dependency. Needs Node 22.18 or newer. |
| Styling | Hand-written CSS in `styles/`, imported by `app/globals.css` | No CSS framework. Tokens are CSS custom properties. |
| Icons | Inline SVG paths (`components/ui/icon.tsx`); brand logos from `simple-icons` | No icon library. |
| Fonts | `next/font/google`: Inter, Space Grotesk, Noto Sans Arabic | Self-hosted at build time, so the CSP allows fonts from `'self'` only. |
| Email | `nodemailer` | Optional; enabled by `SMTP_HOST`. |
| Tests | `node --test` (unit and database), Playwright (browser) | See [development.md](development.md). |

## Folder layout

```
app/                 Routes only; one folder per URL, no route groups
  login/ signup/ …   Public pages (sign-in, sign-up, email confirmation, password reset)
  overview/ pims/ tools/ benefits/ support/ calendar/ teams/
                     Signed-in sections; each has a layout.tsx that wraps it in the portal shell
  api/               Route handlers: health, contract documents, medical card
  globals.css        Imports the files in styles/ in order
  layout.tsx         Root layout: fonts, language and direction, theme cookie
actions/             Server Actions, one file per area (auth, email, profile, pims, tools, support, leaves, teams)
components/
  layout/            Portal shell: header, navigation, account menu, footer, sign-in layout
  ui/                Shared pieces: form fields, segmented tabs, icons, logo tiles, progress ring
  auth/ overview/ pims/ tools/ support/ calendar/ teams/
                     Components used by one section
lib/
  auth/              Sessions, password hashing and policy, roles, rate limits, email tokens
  db/                Connection, schema and migrations, reference data
  services/          Database reads and writes per area (profile, leaves, teams, tickets, …)
  data/              Fixed lists: holidays, IT toolkit, external portals, contract documents, brand logos
  i18n/              English and Arabic copy, and helpers for server and client components
  calendar.ts, leave-rules.ts, org.ts, format.ts, form.ts …
                     Plain logic shared by pages, forms and actions
styles/              tokens, base, ui, layout, then one file per section
proxy.ts             Per-request Content Security Policy with a nonce
tests/ e2e/          Unit and database tests; Playwright browser tests
scripts/             seed-demo.ts, smoke.mjs, e2e-server.mjs
docs/                This documentation
```

Every signed-in page calls `requireUser()` itself (or through its section header), so a page cannot be reached
without a session. The section `layout.tsx` files only add the portal shell.

## Request flow

```mermaid
flowchart LR
  B[Browser] --> P[proxy.ts<br/>CSP + nonce]
  P --> R{Public page?}
  R -->|yes| A[Sign-in pages]
  R -->|no| L[page: requireUser]
  L -->|no session| X[redirect /login]
  L -->|session| S[Server component<br/>reads SQLite]
  S --> C[Client components<br/>forms, org chart]
  C -->|Server Action| ACT[actions/*<br/>validate, authorise, write]
  ACT --> DB[(SQLite)]
  S --> DB
```

- **Reads** happen in server components, directly through `lib/services/*` functions that run SQL.
- **Writes** are Server Actions (`"use server"`). Each one parses the form with helpers in `lib/form.ts`, checks the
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
| Fixed content in `lib/data/` | Reviewable, typed, no CMS to run | A content change is a code change |
| Hand-written CSS with tokens | Matches the main site exactly; small payload | No utility classes; discipline needed to reuse tokens |
| CSP via `proxy.ts` | A fresh nonce per request blocks injected scripts | Pages cannot be statically cached |
| First account becomes admin | Someone must hand out roles on a new install | Sign-up is closed in production until configured so a stranger cannot claim it |

## Configuration surface

All behaviour switches are environment variables, listed in `.env.example` and explained in
[deployment.md](deployment.md). There is no admin settings screen.
