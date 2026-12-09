# Deployment

The portal is one container with one volume. SQLite needs a writable disk, so host it on a server or container
platform, **not** a serverless platform.

## Environment variables

Copy `.env.example` to `.env`. All are optional in development.

| Variable | Purpose | Production guidance |
| --- | --- | --- |
| `PORTAL_DB_PATH` | Database file location (default `data/portal.db`; `/data/portal.db` in Docker) | Keep on a persistent volume |
| `PORTAL_BACKUP`, `PORTAL_BACKUP_DIR`, `PORTAL_BACKUP_KEEP`, `PORTAL_BACKUP_EVERY_HOURS` | Automatic backups: `off` switches them off; folder (default `backups` beside the database); how many to keep (14); hours between backups (24) | Leave on; see [Backups](#backups) |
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
3. `run`: Node 24 Alpine pinned by digest, non-root `portal` user, `/data` volume, health check, `node nfe/server.js`.

[`deployment/docker-compose.yml`](../deployment/docker-compose.yml) adds a read-only root filesystem, tmpfs for `/tmp` and
`/app/nfe/.next/cache`, dropped capabilities and `no-new-privileges`. Data lives in the `portal-data` volume.

### Reverse proxy checklist

- Terminate TLS and redirect HTTP to HTTPS.
- Forward `Host` and overwrite (not append to) `X-Forwarded-For`, then set `PORTAL_TRUST_PROXY=true`.
- Do not cache responses; the app already sends `no-store`.
- Do not strip the security headers or the CSP.

## Health check

`GET /api/health` returns `{"status":"ok"}` when the database can be read, otherwise a failure status. It is used by
the Docker `HEALTHCHECK`, CI and `scripts/smoke.mjs`.

## Backups

The portal backs itself up. Shortly after it starts, and then every 24 hours, it writes a consistent copy of the
database with SQLite's `VACUUM INTO` (safe while the portal is in use) to a `backups` folder beside the database
(`/data/backups` in Docker), and keeps the newest 14. The settings are in the table above.

- **See and make backups:** Admin › Backups lists them, makes one on demand, and downloads one.
- **Make one from the command line:** `npm run db:backup` (set `PORTAL_DB_PATH` to point at the database).
- **Keep a copy somewhere else.** The automatic backups sit on the same disk or volume as the database, so they
  protect against mistakes and corruption but not against losing the volume. Download one now and then (Admin ›
  Backups), or copy `/data/backups` off the host on a schedule.
- **What is not included:** uploaded files (sick-leave certificates, marriage and birth certificates) live in
  `uploads/` beside the database and are not part of the database copy. Back up that folder too, or snapshot the
  whole volume.
- **Treat every copy as a secret.** It holds everyone's password hashes and personal details. Each download is
  written to the audit log.

### Restore a backup

Stop the portal first; restoring while it runs would be overwritten or corrupt the file.

```bash
# From a checkout, with the portal stopped (PORTAL_DB_PATH points at the database):
npm run db:restore                      # lists the backups
npm run db:restore -- portal-2027-01-04T10-20-30-123Z.db
```

The script checks the backup opens and passes SQLite's integrity check, keeps the current database next to it as
`portal.db.before-restore-<time>` (so the restore can be undone), removes leftover `-wal` and `-shm` files, and puts
the backup in place. In Docker the image has no scripts, so use the volume directly:

```bash
docker compose -f deployment/docker-compose.yml stop portal
docker compose -f deployment/docker-compose.yml run --rm --no-deps --entrypoint sh portal -c \
  "cp /data/portal.db /data/portal.db.before-restore && cp /data/backups/NAME.db /data/portal.db && rm -f /data/portal.db-wal /data/portal.db-shm"
docker compose -f deployment/docker-compose.yml up -d portal
```

Test a restore on a copy occasionally, so you know it works before you need it.

## Upgrades

Pull the new image or code and restart. The schema migrates itself on start (`migrate()` is idempotent). Roll back
by starting the previous image; migrations only add columns and indexes, so older code keeps working.

## CI/CD

| Workflow | Trigger | What it does |
| --- | --- | --- |
| `ci.yml` | Pull request, push to `main` | Lint and typecheck; unit and database tests on Node 22.18 and 24; production build with HTTP smoke test; Playwright browser tests with Mailpit; `npm audit`; Docker build; TruffleHog and Trivy scans |
| `codeql.yml` | Pull request, schedule | CodeQL analysis |
| `cd.yml` | CI passes on `main`, or a `v*.*.*` tag | Builds and pushes the image to GitHub Container Registry (`latest`, commit SHA, semver) with build provenance attestation |
| `dependabot.yml` | Weekly | Proposes updates for npm, GitHub Actions and Docker, including digest pins |

All Actions are pinned by commit digest with the version in a comment.

## Local development services

The `mailpit` service in `deployment/docker-compose.yml` is a test mail server (SMTP on 1025, inbox on 8025), bound to `127.0.0.1`. Remove it in production and point `SMTP_*` at a real provider.
