# Neuravic Portal

The internal Neuravic portal, built with Next.js and the same colours as the main Neuravic site. Every page needs an
account: people sign up once, then sign in.

## Stack

The portal uses this fixed set of tools and nothing else. Keep it that way: add a new library only when these cannot
do the job.

| Part | Tool |
| --- | --- |
| Framework | Next.js 16 (App Router, Server Actions) with React 19 |
| Language | TypeScript |
| Styling | Plain CSS in `nfe/styles/`, with design tokens as CSS variables |
| Database | PostgreSQL (`pg`), with the portal's tables in their own `portal` schema |
| Email | nodemailer (Mailpit for testing) |
| Logos | simple-icons |
| Checks | ESLint, `node --test`, Playwright |
| Running it | Vercel, or Docker: one `deployment/Dockerfile` and one `deployment/docker-compose.yml` |

## Folders

| Folder | What is in it |
| --- | --- |
| `nfe/` | Frontend: the Next.js app (routes, components, styles, public files) |
| `nbe/` | Backend: Server Actions, auth, services, business rules, email, copy in both languages |
| `database/` | PostgreSQL connection, schema and reference data |
| `test/` | Unit (`test/unit`), integration (`test/integration`) and browser (`test/e2e`) tests |
| `deployment/` | `Dockerfile` and `docker-compose.yml` |
| `scripts/` | Demo seed, smoke test, browser-test server |
| `docs/` | How the portal works, in detail |
| `.claude/skills/`, `.codex/skills/` | Project skills for Claude Code and Codex (same files; `npm run skills:sync` copies one to the other) |

Imports use `@nfe/*`, `@nbe/*` and `@database`. The backend never imports from the frontend. See
[docs/architecture.md](docs/architecture.md) for the full layout.

## Pages

| Route | Page | What it shows |
| --- | --- | --- |
| `/login`, `/signup` | Sign in / Create account | The way in. Signed-in users are sent to the overview. |
| `/overview` | Overview | Greeting, live status, password and tool access that is running out, alerts, the next holidays and new benefits |
| `/pims` | PIMS | The person's own records, in tabs: profile, contract, equipment, civil status and insurance |
| `/tools`, `/tools/new` | Tools | Open, paid and external tools, split into AI and other; recently added tools; admins add new ones |
| `/benefits` | Benefits | Partner offers by category, with how to redeem them |
| `/support` | IT & support | Quick fixes, tickets to IT (`/support/issues`), the IT toolkit and mobile setup |
| `/calendar` | Calendar | Public holidays for Dubai and Cairo, leave requests (`/calendar/leaves`) and sick leave (`/calendar/sick-leave`) |
| `/admin` | Admin | Admins only: accounts (block, force a password reset) and the audit log |
| `/teams` | Teams | Team cards and management, a draggable org chart (`/teams/chart`) and the people directory (`/teams/people`) |

## Run it

```bash
npm install
npm run db:up      # local PostgreSQL in Docker
npm run dev        # http://localhost:5174
npm run seed:demo  # optional: sample people, teams, HR records and leaves for a development database
```

The demo accounts are `zeyad.wael@neuravic.com` (admin) and `mohamed.abssam@neuravic.com` (member), with the password
`Neuravic-demo-2026` (or `DEMO_PASSWORD`). The seed refuses to run in production.

Checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, and `npm run test:e2e` (browser tests for
sign-up, sign-in and themes; run `npx playwright install chromium` once, and build first). Tests need the local
database (`npm run db:up`). Node 22.18 or newer is needed (TypeScript tests); `.nvmrc` pins 24.

The account menu (the initials at the top right) switches language (English or Arabic, right to left) and theme
(light or dark), and signs out.

## Accounts and data

- Everything, including uploaded certificates, is stored in PostgreSQL. Set `DATABASE_URL` (a direct connection, not a
  pooler); in development it defaults to the local database. The tables sit in the `portal` schema, so the database can
  be shared with other apps, such as the Neuravic website, without their tables clashing.
- Passwords are hashed with scrypt. Sessions are random tokens kept in an HTTP-only cookie; only their hash is stored.
- Sign-in is limited to 5 attempts per 15 minutes for each email and caller, and 30 per account in total. A password reset lifts the account limit. The counters live in the database, so they survive restarts.
- Set `PORTAL_ALLOWED_EMAIL_DOMAINS` (see `.env.example`) to allow only company emails to sign up. In production,
  sign-up stays closed until it is set (or `PORTAL_ALLOW_OPEN_SIGNUP=true`), because the first account becomes admin.
- Set `PORTAL_TRUST_PROXY=true` only behind a reverse proxy that overwrites `X-Forwarded-For`. Without it, callers are
  told apart by a fingerprint of their browser headers, so one person cannot use up everyone else's attempts.
- Security activity is written to the audit log: sign-ups, successful and failed sign-ins, blocks, email
  confirmations, password changes and resets, and people added, moved or put in new teams.
- Changing a password signs out every other session.
- Passwords use scrypt (N=2^16, r=8, p=2) with the cost stored in each hash; older hashes are upgraded when their owner signs in. In production the session cookie is `__Host-` prefixed.
- `GET /api/health` reports whether the database can be reached. Backups are the database provider's job.

## Email

Email is switched on by setting `SMTP_HOST` (see `.env.example`). With it on:

- A new account must confirm its email address from a link before it can sign in, so a company domain in
  `PORTAL_ALLOWED_EMAIL_DOMAINS` really proves the person owns that mailbox. Sign-up gives the same answer whether or not
  an address is already registered; the real owner gets an email instead.
- **Forgot your password?** on the sign-in page emails a one-hour, single-use link. Using it signs the account out everywhere.
- Links are built from `PORTAL_BASE_URL`, never from request headers. Tokens are random and only their hash is stored.
- In production, sign-up from an allowed domain stays closed until email is set up (or `PORTAL_ALLOW_UNVERIFIED_EMAIL=true`).
  Accounts that existed before this feature count as confirmed.

For development, `npm run docker:mail` starts [Mailpit](https://mailpit.axllent.org), a test
mail server (it replaces MailHog, which is no longer maintained). Use `SMTP_HOST=127.0.0.1 SMTP_PORT=1025` and read mail
at http://localhost:8025. CI runs Mailpit too, and the browser tests read the confirmation and reset emails from it.
For production use a provider such as Resend, Postmark or Amazon SES with `SMTP_REQUIRE_TLS=true`.

## Roles

| Role | Can do |
| --- | --- |
| Admin | Everything a manager can. The first account to sign up becomes admin. |
| Manager | Add people, create teams and move people between teams; add tools; approve or reject their team's leave. Their own leave is approved straight away. |
| Member | Use every page for themselves. On Teams they see the entities and their own team. Everyone starts as a member. |

An account whose `account_status` is `blocked` cannot sign in. Every permission is checked on the server, not only
hidden in the page.

## Content

Fixed lists live in `nbe/data/`: `holidays.ts` (2027; lunar holidays are marked as expected), `it-toolkit.ts`,
`external-portals.ts`, `contract-documents.ts` and `brand-logos.ts`. Tools and benefits are rows in the database,
so admins can add tools from the portal. Logos come from [Simple Icons](https://simpleicons.org); anything without one
shows a lettered tile. Copy for both languages is in `nbe/i18n/en.ts` and `nbe/i18n/ar.ts`.

## Deploy

On Vercel: [`vercel.json`](vercel.json) holds the build settings; set `DATABASE_URL` and the variables in
[docs/deployment.md](docs/deployment.md#vercel).

With Docker:

```bash
npm run docker:up   # portal on 127.0.0.1:5174, test mail inbox on 127.0.0.1:8025
```

In production, remove the `postgres` and `mailpit` services and the `environment` lines from
`deployment/docker-compose.yml`, put your database and mail provider in `.env`, and put an HTTPS reverse proxy in front.

The image is multi-stage, runs as a non-root user on a read-only filesystem and has a health check on `/api/health`. Copy `.env.example` to `.env` first and set the sign-up variables. GitHub Actions
(`.github/workflows/ci.yml`) runs lint, typecheck, tests, build, `npm audit` and a Docker build on every pull request;
Dependabot proposes weekly updates. See `.github/SECURITY.md`.

## Documentation

Design and operations docs live in [`docs/`](docs/README.md): architecture, design system, pages, data model, auth and
email, roles, security, deployment, development and roadmap.
