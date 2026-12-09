# Data model

One SQLite file (default `data/portal.db`, or `PORTAL_DB_PATH`), opened once per server process in
[`database/index.ts`](../database/index.ts). The schema is created with `CREATE TABLE IF NOT EXISTS` on first use, and `migrate()`
upgrades databases made by earlier versions.

## Entity relationships

```mermaid
erDiagram
  users ||--o{ sessions : "has"
  users ||--o{ email_tokens : "has"
  users ||--o{ team_members : "joins"
  teams ||--o{ team_members : "has"
  entities ||--o{ teams : "groups"
  users ||--o{ teams : "leads (lead_id)"
  users ||--o{ audit_log : "acts (actor_id)"

  users {
    int id PK
    text employee_id UK "NV-0001"
    text full_name
    text email UK
    text password_hash "scrypt$N$r$p$salt$key"
    text job_title
    text department
    text office "dubai | cairo | remote"
    text phone
    text start_date
    text bio
    text role "admin | manager | member"
    text created_at
    text last_login_at
    text email_verified_at
    text account_status "active | issue | blocked"
  }
  sessions {
    text token_hash PK "SHA-256 of the cookie token"
    int user_id FK
    int expires_at "ms epoch, 14 days"
  }
  entities {
    int id PK
    text name UK "case-insensitive"
    text description
  }
  teams {
    int id PK
    int entity_id FK "nullable, SET NULL"
    int parent_id FK "nullable, the team above"
    text name UK "case-insensitive"
    text description
    int lead_id FK "nullable, SET NULL"
    int created_by FK "nullable, SET NULL"
  }
  team_members {
    int team_id PK,FK
    int user_id PK,FK
    text added_at
  }
  email_tokens {
    text token_hash PK
    int user_id FK
    text purpose "verify | reset"
    int expires_at
  }
  rate_limits {
    text key
    int at "ms epoch"
  }
  audit_log {
    int id PK
    text at
    int actor_id FK "nullable"
    text actor_email
    text action
    text detail "max 300 chars"
  }
```

## Tables

| Table | Purpose | Notes |
| --- | --- | --- |
| `users` | Accounts and profile fields | `employee_id` is `pending-…` for a moment, then `NV-0001` from the row id, inside one transaction |
| `sessions` | Signed-in browsers | Only the SHA-256 of the token is stored; expired rows are deleted when a session starts |
| `entities` | Top level of the hierarchy | Teams keep existing if one is removed (`entity_id` becomes NULL) |
| `teams` | Groups of people | Unique name; optional entity, parent team and lead |
| `team_members` | Team membership | Composite key; cascades. The app keeps one team per person |
| `contracts`, `devices`, `phone_lines`, `tool_access` | PIMS contract and equipment records | One contract per person; tool access drives the overview's expiry alerts |
| `family_members`, `insurance_policies`, `beneficiaries` | PIMS civil status and insurance | Spouse and children; medical and life policies; beneficiary shares |
| `documents` | Uploaded family certificates | Stores the original name and the random stored name; the file sits in `uploads/` beside the database |
| `tools`, `benefits` | Tools and Benefits catalogues | Reference rows are seeded on start (`database/seed.ts`); admins and managers add tools |
| `leave_requests` | Leave and sick-leave requests | `days` is a JSON array of dates; `certificate` is the stored name of a sick note |
| `tickets` | Support tickets to IT | Shown as `IT-<id>` |
| `email_tokens` | Single-use confirmation and reset links | One live token per user and purpose; SHA-256 only; 24 h (verify), 1 h (reset) |
| `rate_limits` | Attempt timestamps per key | 15-minute window, swept every 500 inserts or 15 minutes, capped at 50,000 rows |
| `audit_log` | Security trail | Append-only from the app; the actor survives as an email even if the user is deleted |

### Rate limit keys

| Key | Meaning | Limit per 15 min |
| --- | --- | --- |
| `signin:<caller>:<email>` | One caller against one account | 5 |
| `signin-account:<email>` | All callers against one account | 30 (cleared by a password reset) |
| `signup:<caller>` / `signup-all` | Sign-ups | 10 / 300 |
| `verify-request:…`, `reset-request:…` (+ `-all`) | Email requests | 5 / 300 |
| `mail:<email>` | Emails sent to one address | 3 |
| `audit:<email>` | Logging a block once per window | 1 |

### Audit actions

`signup`, `signup.admin`, `signin.success`, `signin.failed`, `signin.blocked`, `email.verified`,
`password.reset.requested`, `password.reset`, `password.changed`, `person.added`, `person.moved`, `team.created`.

Read the log with any SQLite tool, for example `sqlite3 data/portal.db "SELECT * FROM audit_log ORDER BY id DESC LIMIT 50"`.

## Connection settings

Set on open: `journal_mode=WAL`, `synchronous=NORMAL`, `foreign_keys=ON`, `busy_timeout=5000`, `trusted_schema=OFF`,
`secure_delete=ON`. The folder is created `0700` and the file `0600` (ignored where the OS has no POSIX modes).

## Migrations

`migrate()` runs on every start and is idempotent. It adds any column an older database lacks (role, email
confirmation, the PIMS profile fields, `marital_status`, `account_status`, `password_changed_at`, `teams.entity_id`,
`teams.parent_id`), creates the indexes, and promotes the earliest account to admin if no admin exists.

To change the schema: add the new column or table to `SCHEMA` for fresh databases, and add a guarded `ALTER TABLE`
(check `PRAGMA table_info`) to `migrate()` for existing ones. Add a test in `test/unit/db.test.ts`.

## Transactions

`transaction(work)` wraps `BEGIN IMMEDIATE … COMMIT/ROLLBACK`. Use it whenever more than one statement must succeed
together: account creation (including first-admin promotion), token creation and use, rate-limit checks, role and
team changes.

## Reading data

Each area has its queries in `nbe/services/` (for example `getOrganisation()` reads entities, teams and people in three
queries, and `nbe/rules/org.ts` builds every Teams view from that). Rows are copied to plain objects before reaching client components.

## Backup and restore

The database is the only state, apart from uploaded files in `uploads/` beside it. The portal makes its own backups
and has commands to make and restore them: see [deployment.md](deployment.md#backups). Copies hold password hashes and
personal details, so treat them as secrets. In Docker the data is the `portal-data` volume mounted at `/data`.
