# Deployment

The portal is a Next.js app with a PostgreSQL database. It keeps nothing on its own disk, so it runs on Vercel or as a
container.

## Vercel

[`vercel.json`](../vercel.json) builds the app in `nfe/` from the repository root.

1. Create a Vercel project from the repository.
2. Connect the database to it (Storage › the Neon database › Connect project). That sets `DATABASE_URL` and
   `DATABASE_URL_UNPOOLED`. The portal creates its own `portal` schema on the first request.
3. Set `PORTAL_ALLOWED_EMAIL_DOMAINS`, `PORTAL_BASE_URL`, `PORTAL_TRUST_PROXY=true` (Vercel sets `X-Forwarded-For`
   itself) and the `SMTP_*` variables below.
4. Deploy, check `/api/health`, then sign up the intended admin first.

Preview deployments use the same variables unless you set others. Give them their own `PORTAL_DB_SCHEMA` (for example
`portal_preview`) so they never touch live data.

## Environment variables

Copy `.env.example` to `.env`. All are optional in development.

| Variable | Purpose | Production guidance |
| --- | --- | --- |
| `DATABASE_URL` | PostgreSQL connection (defaults to the local database in development) | Required |
| `DATABASE_URL_UNPOOLED` | Direct connection, used instead of `DATABASE_URL` when set | Required if `DATABASE_URL` goes through a pooler |
| `PORTAL_DB_SCHEMA` | Schema for the portal's tables (default `portal`) | Leave as is |
| `PORTAL_ALLOWED_EMAIL_DOMAINS` | Comma-separated domains allowed to sign up, e.g. `neuravic.com` | Set this |
| `PORTAL_ALLOW_OPEN_SIGNUP` | `true` lets any address sign up when no domains are listed | Leave off unless an admin exists and you accept open sign-up |
| `PORTAL_ALLOW_UNVERIFIED_EMAIL` | `true` lets an allowed domain sign up without confirmation | Leave off; set up email instead |
| `PORTAL_TRUST_PROXY` | `true` to read the client address from `X-Forwarded-For` | Only behind a proxy that overwrites it |
| `PORTAL_BASE_URL` | Public URL for links in emails, e.g. `https://portal.neuravic.com` | Required for email in production |
| `SMTP_HOST`, `SMTP_PORT` | Mail server (turns email on). Port defaults to 587 | Provider values |
| `SMTP_SECURE` | `true` for TLS from the first byte (usually port 465) | Per provider |
| `SMTP_REQUIRE_TLS` | `true` refuses unencrypted connections | `true` |
| `SMTP_USER`, `SMTP_PASS` | Credentials | Provider values; keep secret |
| `MAIL_FROM` | From header, e.g. `Neuravic Portal <no-reply@your-domain>` | Use a verified sender |

`NODE_ENV=production` (set by `next start` and the image) switches on the `__Host-` Secure cookie, closed sign-up
defaults and a stricter CSP.

## Docker

```bash
cp .env.example .env        # edit it
npm run docker:up
```

Serves on `127.0.0.1:5174`. Put an HTTPS reverse proxy (Caddy, nginx, Traefik, a cloud load balancer) in front.

The image ([`deployment/Dockerfile`](../deployment/Dockerfile)):

1. `deps`: `npm ci --ignore-scripts` with a build cache.
2. `build`: `npm run build` (standalone output).
3. `run`: Node 24 Alpine pinned by digest, non-root `portal` user, health check, `node nfe/server.js`.

[`deployment/docker-compose.yml`](../deployment/docker-compose.yml) adds a read-only root filesystem, tmpfs for `/tmp` and
`/app/nfe/.next/cache`, dropped capabilities and `no-new-privileges`. Its `postgres` service (password `portal`,
reachable from this computer only) is for development; in production remove it and set `DATABASE_URL`.

### Reverse proxy checklist

- Terminate TLS and redirect HTTP to HTTPS.
- Forward `Host` and overwrite (not append to) `X-Forwarded-For`, then set `PORTAL_TRUST_PROXY=true`.
- Do not cache responses; the app already sends `no-store`.
- Do not strip the security headers or the CSP.

## Health check

`GET /api/health` returns `{"status":"ok"}` when the database can be reached, otherwise a failure status. It is used by
the Docker `HEALTHCHECK`, CI and `scripts/smoke.mjs`.

## Backups

The portal makes no backups of its own: use the database host's. Neon keeps a history you can restore from (Neon console
› Branches › Restore); how far back depends on the plan. For a copy you hold yourself:

```bash
pg_dump "$DATABASE_URL_UNPOOLED" --schema=portal --format=custom --file=portal.dump
```

Treat every copy as a secret: it holds password hashes, personal details and uploaded certificates.

## Upgrades

Deploy the new code. Missing tables are created on the first request. Roll back by deploying the previous version;
schema changes only add things, so older code keeps working.

## CI/CD

| Workflow | Trigger | What it does |
| --- | --- | --- |
| `ci.yml` | Pull request, push to `main` | Lint and typecheck; unit and database tests on Node 22.18 and 24; production build with HTTP smoke test; Playwright browser tests with Mailpit; `npm audit`; Docker build; TruffleHog and Trivy scans |
| `codeql.yml` | Pull request, schedule | CodeQL analysis |
| `cd.yml` | CI passes on `main`, or a `v*.*.*` tag | Builds and pushes the image to GitHub Container Registry (`latest`, commit SHA, semver) with build provenance attestation |
| `dependabot.yml` | Weekly | Proposes updates for npm, GitHub Actions and Docker, including digest pins |

All Actions are pinned by commit digest with the version in a comment.

## Local development services

`deployment/docker-compose.yml` has `postgres` (port 5434) and `mailpit`, a test mail server (SMTP on 1025, inbox on
8025), both bound to `127.0.0.1`. Remove them in production and point `DATABASE_URL` and `SMTP_*` at real services.
