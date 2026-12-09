# Data model

One SQLite file (default `data/portal.db`, or `PORTAL_DB_PATH`), opened once per server process in
[`lib/db.ts`](../lib/db.ts). The schema is created with `CREATE TABLE IF NOT EXISTS` on first use, and `migrate()`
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
| `entities` | Top level of the hierarchy | Deleting one keeps its teams (`entity_id` becomes NULL) |
| `teams` | Groups of people | Unique name; optional entity and lead |
| `team_members` | Many-to-many membership | Composite key; cascades when a team or user is deleted |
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
`password.reset.requested`, `password.reset`, `password.changed`, `role.changed`, `team.deleted`, `entity.deleted`.

Read the log with any SQLite tool, for example `sqlite3 data/portal.db "SELECT * FROM audit_log ORDER BY id DESC LIMIT 50"`.

## Connection settings

Set on open: `journal_mode=WAL`, `synchronous=NORMAL`, `foreign_keys=ON`, `busy_timeout=5000`, `trusted_schema=OFF`,
`secure_delete=ON`. The folder is created `0700` and the file `0600` (ignored where the OS has no POSIX modes).

## Migrations

`migrate()` runs on every start and is idempotent. It currently:

1. Adds `users.role` if missing.
2. Adds `users.email_verified_at` if missing and marks existing accounts as confirmed.
3. Adds `teams.entity_id` if missing.
4. Creates indexes on `teams(entity_id)`, `teams(lead_id)`, `sessions(expires_at)`, `audit_log(at)`.
5. Promotes the earliest account to admin if no admin exists.

To change the schema: add the new column or table to `SCHEMA` for fresh databases, and add a guarded `ALTER TABLE`
(check `PRAGMA table_info`) to `migrate()` for existing ones. Add a test in `tests/db.test.ts`.

## Transactions

`transaction(work)` wraps `BEGIN IMMEDIATE … COMMIT/ROLLBACK`. Use it whenever more than one statement must succeed
together: account creation (including first-admin promotion), token creation and use, rate-limit checks, role and
entity changes.

## Reading data

`lib/team.ts` holds the heavier queries. `listTeams()` fetches every team's first five members (lead first) with one
window-function query instead of one per team. Rows are copied to plain objects before reaching client components.

## Backup and restore

The database is the only state. Back up the file (and its `-wal` file, or use `sqlite3 portal.db ".backup out.db"`)
and treat copies as secrets: they hold password hashes and personal details. In Docker the data is the `portal-data`
volume mounted at `/data`.
