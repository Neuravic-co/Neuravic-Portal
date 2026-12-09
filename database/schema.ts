import type { DatabaseSync } from "node:sqlite";

const NOW = "(strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))";

/** Every table the portal uses. Safe to run on every start: each statement only creates what is missing. */
export const SCHEMA = `
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    employee_id TEXT NOT NULL UNIQUE,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    job_title TEXT NOT NULL DEFAULT '',
    department TEXT NOT NULL DEFAULT '',
    office TEXT NOT NULL DEFAULT '',
    phone TEXT NOT NULL DEFAULT '',
    start_date TEXT NOT NULL DEFAULT '',
    bio TEXT NOT NULL DEFAULT '',
    role TEXT NOT NULL DEFAULT 'member',
    created_at TEXT NOT NULL DEFAULT ${NOW},
    last_login_at TEXT,
    email_verified_at TEXT
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
  CREATE TABLE IF NOT EXISTS entities (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE COLLATE NOCASE,
    description TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL DEFAULT ${NOW}
  );
  CREATE TABLE IF NOT EXISTS teams (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entity_id INTEGER REFERENCES entities(id) ON DELETE SET NULL,
    name TEXT NOT NULL UNIQUE COLLATE NOCASE,
    description TEXT NOT NULL DEFAULT '',
    lead_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT ${NOW}
  );
  CREATE TABLE IF NOT EXISTS team_members (
    team_id INTEGER NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    added_at TEXT NOT NULL DEFAULT ${NOW},
    PRIMARY KEY (team_id, user_id)
  );
  CREATE INDEX IF NOT EXISTS team_members_user ON team_members(user_id);
  CREATE TABLE IF NOT EXISTS email_tokens (
    token_hash TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purpose TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS email_tokens_user ON email_tokens(user_id, purpose);
  CREATE TABLE IF NOT EXISTS rate_limits (
    key TEXT NOT NULL,
    at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS rate_limits_key ON rate_limits(key, at);
  CREATE INDEX IF NOT EXISTS rate_limits_at ON rate_limits(at);
  CREATE TABLE IF NOT EXISTS audit_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    at TEXT NOT NULL DEFAULT ${NOW},
    actor_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    actor_email TEXT NOT NULL DEFAULT '',
    action TEXT NOT NULL,
    detail TEXT NOT NULL DEFAULT ''
  );

  -- PIMS › Contract details. One row per person, filled in by the People team.
  CREATE TABLE IF NOT EXISTS contracts (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    contract_ref TEXT NOT NULL DEFAULT '',
    job_ref TEXT NOT NULL DEFAULT '',
    offer_ref TEXT NOT NULL DEFAULT '',
    position TEXT NOT NULL DEFAULT '',
    reports_to TEXT NOT NULL DEFAULT '',
    grade TEXT NOT NULL DEFAULT '',
    monthly_salary TEXT NOT NULL DEFAULT '',
    yearly_salary TEXT NOT NULL DEFAULT '',
    housing_allowance TEXT NOT NULL DEFAULT '',
    transport_allowance TEXT NOT NULL DEFAULT '',
    job_posted_on TEXT NOT NULL DEFAULT '',
    applied_on TEXT NOT NULL DEFAULT '',
    interviewed_on TEXT NOT NULL DEFAULT '',
    offer_sent_on TEXT NOT NULL DEFAULT '',
    offer_accepted_on TEXT NOT NULL DEFAULT '',
    signed_on TEXT NOT NULL DEFAULT '',
    review_on TEXT NOT NULL DEFAULT ''
  );

  -- PIMS › Tools: equipment, the work phone line and software accounts.
  CREATE TABLE IF NOT EXISTS devices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('laptop', 'monitor', 'phone', 'keyboard', 'mouse', 'headset')),
    model TEXT NOT NULL,
    asset_tag TEXT NOT NULL UNIQUE,
    serial TEXT NOT NULL DEFAULT '',
    assigned_on TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS devices_user ON devices(user_id);
  CREATE TABLE IF NOT EXISTS phone_lines (
    user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    number TEXT NOT NULL,
    extension TEXT NOT NULL DEFAULT '',
    carrier TEXT NOT NULL DEFAULT '',
    plan TEXT NOT NULL DEFAULT '',
    sim TEXT NOT NULL DEFAULT ''
  );
  CREATE TABLE IF NOT EXISTS tool_access (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tool TEXT NOT NULL,
    granted_on TEXT NOT NULL,
    expires_on TEXT NOT NULL,
    UNIQUE (user_id, tool)
  );

  -- PIMS › Civil status and Health & life insurance.
  CREATE TABLE IF NOT EXISTS family_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    relation TEXT NOT NULL CHECK (relation IN ('spouse', 'child')),
    name TEXT NOT NULL,
    dob TEXT NOT NULL DEFAULT '',
    nationality TEXT NOT NULL DEFAULT '',
    since TEXT NOT NULL DEFAULT ''
  );
  CREATE INDEX IF NOT EXISTS family_members_user ON family_members(user_id);
  CREATE TABLE IF NOT EXISTS insurance_policies (
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('medical', 'life')),
    provider TEXT NOT NULL,
    plan TEXT NOT NULL DEFAULT '',
    policy_number TEXT NOT NULL,
    card_number TEXT NOT NULL DEFAULT '',
    network TEXT NOT NULL DEFAULT '',
    cover TEXT NOT NULL DEFAULT '',
    valid_from TEXT NOT NULL,
    valid_to TEXT NOT NULL,
    PRIMARY KEY (user_id, kind)
  );
  CREATE TABLE IF NOT EXISTS beneficiaries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    relation TEXT NOT NULL DEFAULT '',
    share INTEGER NOT NULL CHECK (share BETWEEN 1 AND 100)
  );
  CREATE INDEX IF NOT EXISTS beneficiaries_user ON beneficiaries(user_id);

  -- Tools and Benefits catalogues.
  CREATE TABLE IF NOT EXISTS tools (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE COLLATE NOCASE,
    kind TEXT NOT NULL CHECK (kind IN ('open', 'paid')),
    tool_group TEXT NOT NULL CHECK (tool_group IN ('ai', 'other')),
    category_en TEXT NOT NULL DEFAULT '',
    category_ar TEXT NOT NULL DEFAULT '',
    licence TEXT NOT NULL DEFAULT '',
    url TEXT NOT NULL DEFAULT '',
    added_on TEXT,
    added_by INTEGER REFERENCES users(id) ON DELETE SET NULL
  );
  CREATE TABLE IF NOT EXISTS benefits (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL CHECK (category IN ('food', 'home', 'tech', 'fitness', 'shopping', 'travel')),
    partner TEXT NOT NULL,
    city TEXT NOT NULL CHECK (city IN ('dubai', 'cairo', 'both')),
    deal_en TEXT NOT NULL,
    deal_ar TEXT NOT NULL,
    text_en TEXT NOT NULL,
    text_ar TEXT NOT NULL,
    how_en TEXT NOT NULL,
    how_ar TEXT NOT NULL,
    added_on TEXT NOT NULL
  );

  -- Calendar › Leaves and Sick leave.
  CREATE TABLE IF NOT EXISTS leave_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type TEXT NOT NULL CHECK (type IN ('annual', 'sick', 'casual', 'emergency', 'unpaid', 'wfh')),
    part TEXT NOT NULL CHECK (part IN ('full', 'am', 'pm')),
    -- The working days taken, as a JSON array of YYYY-MM-DD.
    days TEXT NOT NULL,
    amount REAL NOT NULL,
    note TEXT NOT NULL DEFAULT '',
    certificate TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL CHECK (status IN ('pending', 'approved', 'rejected')),
    decided_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
    created_at TEXT NOT NULL DEFAULT ${NOW}
  );
  CREATE INDEX IF NOT EXISTS leave_requests_user ON leave_requests(user_id);

  -- Files people upload: family certificates from PIMS. Sick-leave certificates are named on their leave request.
  CREATE TABLE IF NOT EXISTS documents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    kind TEXT NOT NULL CHECK (kind IN ('marriage', 'birth')),
    file_name TEXT NOT NULL,
    stored_name TEXT NOT NULL UNIQUE,
    uploaded_at TEXT NOT NULL DEFAULT ${NOW}
  );
  CREATE INDEX IF NOT EXISTS documents_user ON documents(user_id);

  -- Support › tickets to IT. Shown as IT-<id>.
  CREATE TABLE IF NOT EXISTS tickets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    category TEXT NOT NULL CHECK (category IN ('access', 'hardware', 'software', 'network', 'security', 'other')),
    priority TEXT NOT NULL CHECK (priority IN ('low', 'normal', 'urgent')),
    subject TEXT NOT NULL,
    details TEXT NOT NULL DEFAULT '',
    status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'progress', 'done')),
    created_at TEXT NOT NULL DEFAULT ${NOW}
  );
  CREATE INDEX IF NOT EXISTS tickets_user ON tickets(user_id);
`;

/** Adds `column` to `table` when a database made by an earlier version of the portal does not have it yet. */
function addColumn(database: DatabaseSync, table: string, column: string, definition: string) {
  const columns = database.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (columns.some((existing) => existing.name === column)) return false;
  database.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  return true;
}

/** Brings a database made by an earlier version of the portal up to date. */
export function migrate(database: DatabaseSync) {
  addColumn(database, "users", "role", "TEXT NOT NULL DEFAULT 'member'");
  if (addColumn(database, "users", "email_verified_at", "TEXT")) {
    // Accounts that existed before email verification was added are trusted as they are.
    database.exec("UPDATE users SET email_verified_at = created_at");
  }
  // PIMS profile details.
  for (const column of ["dob", "nationality", "languages", "personal_email", "address", "emergency_contact", "work_phone"]) {
    addColumn(database, "users", column, "TEXT NOT NULL DEFAULT ''");
  }
  addColumn(database, "users", "marital_status", "TEXT NOT NULL DEFAULT 'single'");
  // active | issue | blocked. A blocked account cannot sign in; the Overview tells the person about the other states.
  addColumn(database, "users", "account_status", "TEXT NOT NULL DEFAULT 'active'");
  // Passwords must be changed every 365 days; counted from here, or from created_at for older accounts.
  addColumn(database, "users", "password_changed_at", "TEXT");

  addColumn(database, "teams", "entity_id", "INTEGER REFERENCES entities(id) ON DELETE SET NULL");
  // A team can sit under another team instead of directly under its entity.
  addColumn(database, "teams", "parent_id", "INTEGER REFERENCES teams(id) ON DELETE SET NULL");

  database.exec(`
    CREATE INDEX IF NOT EXISTS teams_entity ON teams(entity_id);
    CREATE INDEX IF NOT EXISTS teams_lead ON teams(lead_id);
    CREATE INDEX IF NOT EXISTS teams_parent ON teams(parent_id);
    CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
    CREATE INDEX IF NOT EXISTS audit_log_at ON audit_log(at);
  `);
  // Ticket numbers start at IT-1001.
  database.exec("INSERT INTO sqlite_sequence (name, seq) SELECT 'tickets', 1000 WHERE NOT EXISTS (SELECT 1 FROM sqlite_sequence WHERE name = 'tickets')");
  // Someone has to be able to hand out roles: if there is no admin yet, the earliest account becomes one.
  database.exec(`
    UPDATE users SET role = 'admin'
    WHERE id = (SELECT MIN(id) FROM users) AND NOT EXISTS (SELECT 1 FROM users WHERE role = 'admin')
  `);
}
