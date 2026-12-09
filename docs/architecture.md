# Architecture

## Stack

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js 16 (App Router), React 19 | `output: "standalone"` for a small Docker image. This Next.js has breaking changes; see `AGENTS.md` and `node_modules/next/dist/docs/` before changing framework-level code. |
| Language | TypeScript 6 | Strict; checked with `npm run typecheck`. |
| Data | SQLite via built-in `node:sqlite` | No ORM, no driver dependency. Needs Node 22.18 or newer. |
| Styling | Hand-written CSS (`app/globals.css`, `app/theme.css`) | No CSS framework. Tokens are CSS custom properties. |
| Icons | `lucide-react`; brand logos from `simple-icons` | Icons tree-shaken per page. |
| Email | `nodemailer` | Optional; enabled by `SMTP_HOST`. |
| Tests | `node --test` (unit and database), Playwright (browser) | See [development.md](development.md). |

## Folder layout

```
app/
  (auth)/            Public pages: login, signup, verify-email, forgot/reset password, resend-verification
  (portal)/          Signed-in pages: overview, pims, team, tools, calendar, support
  actions/           Server Actions: auth, email, profile, team (all mutations live here)
  api/health/        Health endpoint used by Docker and CI
  globals.css        Base design: tokens, shell, components, pages
  theme.css          Design layer: dark theme, depth, motion, command palette
  layout.tsx         Root layout: fonts, theme cookie, metadata
components/          Shared UI: app shell, command palette, theme toggle, tool cards, form fields
lib/                 Server logic and static content (db, auth, roles, rate limits, mail, tools, holidays)
proxy.ts             Per-request Content Security Policy with a nonce
tests/               Unit and database tests
e2e/                 Playwright browser tests
scripts/             smoke.mjs (HTTP checks) and e2e-server.mjs (test server)
docs/                This documentation
```

Route groups `(auth)` and `(portal)` do not appear in URLs. They exist so each group has its own layout:
`(portal)/layout.tsx` calls `requireUser()` and wraps pages in the app shell, so **every page in that group is
protected by default**; a new page cannot forget to check.

## Request flow

```mermaid
flowchart LR
  B[Browser] --> P[proxy.ts<br/>CSP + nonce]
  P --> R{Route group}
  R -->|auth| A[Public page]
  R -->|portal| L[layout: requireUser]
  L -->|no session| X[redirect /login]
  L -->|session| S[Server component<br/>reads SQLite]
  S --> C[Client components<br/>forms, palette, theme]
  C -->|Server Action| ACT[app/actions/*<br/>validate, authorise, write]
  ACT --> DB[(SQLite)]
  S --> DB
```

- **Reads** happen in server components, directly through `lib/*` functions that run SQL.
- **Writes** are Server Actions (`"use server"`). Each one parses the form with helpers in `lib/form.ts`, checks the
  caller's role, validates input, writes inside a transaction where more than one statement is involved, records an
  audit entry for sensitive changes, then redirects or revalidates.
- **Forms** use `useActionState` with a `FormState` (`error`, `success`, `fieldErrors`, `values`) so a failed submit
  keeps what the person typed.
- Pages are rendered per request (they read the session cookie), which is also what lets the CSP nonce work.

## Rendering and client code

Most of the UI is server-rendered. Client components are limited to what needs the browser: the app shell (mobile
menu), command palette, theme toggle, the team manager and hierarchy views, the holiday calendar, the tool catalogue
filters and the IT toolkit search. Data passed to them is copied to plain objects because `node:sqlite` rows have no
prototype and React cannot serialise them.

## Key decisions

| Decision | Why | Trade-off |
| --- | --- | --- |
| SQLite in the app process | One file to back up, no database server, trivial local setup | Needs a writable disk and a single instance; not for serverless |
| `node:sqlite` instead of an ORM | Fewer dependencies, SQL is visible and bound-parameter only | Hand-written queries and migrations |
| Sessions in the database | Can revoke any session (password change signs out others) | One query per request, cached for the request with `cache()` |
| Rate limits in the database | Survive restarts; shared by every process on the same file | Writes on every attempt, swept periodically and capped at 50,000 rows |
| Static content in `lib/` | Reviewable, typed, no CMS to run | A content change is a code change |
| Hand-written CSS with tokens | Matches the main site exactly; small payload | No utility classes; discipline needed to reuse tokens |
| CSP via `proxy.ts` | A fresh nonce per request blocks injected scripts | Pages cannot be statically cached |
| First account becomes admin | Someone must hand out roles on a new install | Sign-up is closed in production until configured so a stranger cannot claim it |

## Configuration surface

All behaviour switches are environment variables, listed in `.env.example` and explained in
[deployment.md](deployment.md). There is no admin settings screen.
