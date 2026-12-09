/**
 * Fills a development database with the sample people and records from the design, so every screen has something to
 * show. Run it with `npm run seed:demo`. It refuses to run in production and skips anyone who already exists.
 *
 * Every demo account uses the password in DEMO_PASSWORD (default below). Sign in as zeyad.wael@neuravic.com (admin)
 * or mohamed.abssam@neuravic.com (member).
 */
import { db, transaction } from "../database/index.ts";
import { hashPassword } from "../nbe/auth/password-hash.ts";

if (process.env.NODE_ENV === "production") {
  console.error("seed-demo is for development databases only.");
  process.exit(1);
}

const PASSWORD = process.env.DEMO_PASSWORD ?? "Neuravic-demo-2026";
const CREATED = "2026-01-12T09:00:00.000Z";

type DemoPerson = { name: string; email: string; role: "admin" | "manager" | "member"; office: string; team: string; leads?: boolean; job: string };

const PEOPLE: DemoPerson[] = [
  { name: "Zeyad Wael", email: "zeyad.wael@neuravic.com", role: "admin", office: "dubai", team: "Software", job: "Head of Software" },
  { name: "Omar Khaled", email: "omar.khaled@neuravic.com", role: "manager", office: "dubai", team: "Software", leads: true, job: "Software Manager" },
  { name: "Nada Fouad", email: "nada.fouad@neuravic.com", role: "manager", office: "cairo", team: "Quality & Testing", leads: true, job: "Testing Manager" },
  { name: "Karim Nabil", email: "karim.nabil@neuravic.com", role: "manager", office: "dubai", team: "AI", leads: true, job: "AI Manager" },
  { name: "Mariam Adel", email: "mariam.adel@neuravic.com", role: "manager", office: "cairo", team: "Customer Support", leads: true, job: "Support Manager" },
  { name: "Laila Hamdy", email: "laila.hamdy@neuravic.com", role: "manager", office: "dubai", team: "HR", leads: true, job: "HR Manager" },
  { name: "Tarek Samir", email: "tarek.samir@neuravic.com", role: "manager", office: "dubai", team: "Finance", leads: true, job: "Finance Manager" },
  { name: "Youssef Ragab", email: "youssef.ragab@neuravic.com", role: "manager", office: "cairo", team: "DevOps", leads: true, job: "DevOps Manager" },
  { name: "Dina Mansour", email: "dina.mansour@neuravic.com", role: "manager", office: "dubai", team: "Security", leads: true, job: "Security Manager" },
  { name: "Mohamed Abssam", email: "mohamed.abssam@neuravic.com", role: "member", office: "dubai", team: "Software", job: "Senior Engineer" },
  { name: "Salma Hassan", email: "salma.hassan@neuravic.com", role: "member", office: "cairo", team: "AI", job: "Senior Engineer" },
];

/** Full HR records for the two accounts the design shows: the admin and a member. */
const RECORDS = {
  "zeyad.wael@neuravic.com": {
    profile: { dob: "1996-03-14", nationality: "Egyptian", languages: "Arabic, English", phone: "+971 50 412 7783", work_phone: "+971 4 552 0148", personal_email: "zeyad.wael96@gmail.com", address: "Marina Gate 2, Apt 1904, Dubai Marina, Dubai", emergency_contact: "Wael Mostafa · Father · +20 100 245 8831", marital_status: "married" },
    contract: { contract_ref: "NV-CON-2026-007", job_ref: "NV-JOB-2025-042", offer_ref: "NV-OFF-2025-118", position: "Head of Software", reports_to: "Neuravic leadership", grade: "L5", monthly_salary: "AED 32,000", yearly_salary: "AED 384,000", housing_allowance: "AED 8,000 / month", transport_allowance: "AED 1,500 / month" },
    employeeId: "NV-EMP-0001",
    line: { number: "+971 4 552 0148", extension: "4021", carrier: "e& Business", plan: "Business Mobile · 20 GB", sim: "8971 0412 8830 5521 7" },
    models: ["MacBook Pro 14-inch · M3 · 16 GB", "Dell U2723QE · 27-inch 4K", "iPhone 15 · 128 GB", "Logitech MX Keys", "Logitech MX Master 3S", "Jabra Evolve2 65"],
    serials: ["C02XK4M7Q6L3", "CN0P7R2T4491", "F2LXQ8H5N7", "2318LZ04X1A5", "2344LZ19B7C2", "J65-8840213"],
    assets: 1042,
    medical: { policy: "DH-7740-0001", card: "5521 8830 4417 0001" },
    life: { policy: "SK-LF-2026-3318-A", cover: "AED 768,000" },
    spouse: { name: "Nour Hassan", dob: "1997-11-03", nationality: "Egyptian", since: "2022-04-18" },
    children: [{ name: "Adam Wael", dob: "2023-06-09" }],
    beneficiary: { name: "Nour Hassan", relation: "Spouse" },
  },
  "mohamed.abssam@neuravic.com": {
    profile: { dob: "1998-08-22", nationality: "Egyptian", languages: "Arabic, English", phone: "+971 52 733 9046", work_phone: "+971 4 552 0172", personal_email: "m.abssam98@gmail.com", address: "Silicon Oasis, Building 7, Flat 305, Dubai", emergency_contact: "Hala Abssam · Mother · +20 122 804 1176", marital_status: "single" },
    contract: { contract_ref: "NV-CON-2026-019", job_ref: "NV-JOB-2025-057", offer_ref: "NV-OFF-2025-131", position: "Senior Engineer", reports_to: "Omar Khaled", grade: "L3", monthly_salary: "AED 18,500", yearly_salary: "AED 222,000", housing_allowance: "AED 4,500 / month", transport_allowance: "AED 1,000 / month" },
    employeeId: "NV-EMP-0014",
    line: { number: "+971 4 552 0172", extension: "4137", carrier: "e& Business", plan: "Business Mobile · 10 GB", sim: "8971 0412 8830 6634 2" },
    models: ["Dell Latitude 7440 · 16 GB", "Dell P2422H · 24-inch", "Samsung Galaxy S23", "Logitech K380", "Logitech M720", "Jabra Evolve2 40"],
    serials: ["5CG3194KD8", "CN0M2H5V7712", "R5CW20Q8LPE", "2231LZ77A4D1", "2301LZ52F8E9", "J40-7712085"],
    assets: 1142,
    medical: { policy: "DH-7740-0014", card: "5521 8830 4417 0014" },
    life: { policy: "SK-LF-2026-3318-B", cover: "AED 444,000" },
    spouse: null,
    children: [],
    beneficiary: { name: "Hala Abssam", relation: "Other" },
  },
} as const;

const DEVICE_KINDS = ["laptop", "monitor", "phone", "keyboard", "mouse", "headset"] as const;
const ACCESS = [
  ["GitHub", "2026-09-02", "2026-12-01"],
  ["Figma", "2026-09-17", "2026-12-16"],
  ["Microsoft 365", "2026-12-01", "2027-12-01"],
  ["Slack", "2026-07-01", "2027-06-30"],
  ["Jira", "2026-07-01", "2027-06-30"],
] as const;

const database = db();
const passwordHash = await hashPassword(PASSWORD);
const teamId = (name: string) => (database.prepare("SELECT id FROM teams WHERE name = ?").get(name) as { id: number } | undefined)?.id ?? null;

transaction(() => {
  for (const person of PEOPLE) {
    if (database.prepare("SELECT 1 FROM users WHERE email = ?").get(person.email)) {
      console.log(`skip ${person.email} (exists)`);
      continue;
    }
    const record = RECORDS[person.email as keyof typeof RECORDS];
    const id = Number(
      database
        .prepare(
          `INSERT INTO users (employee_id, full_name, email, password_hash, job_title, department, office, role, created_at,
                              email_verified_at, password_changed_at, start_date)
           VALUES (?, ?, ?, ?, ?, 'Engineering', ?, ?, ?, ?, ?, '2026-01-12')`,
        )
        .run(`pending-${person.email}`, person.name, person.email, passwordHash, person.job, person.office, person.role, CREATED, CREATED, CREATED)
        .lastInsertRowid,
    );
    database.prepare("UPDATE users SET employee_id = ? WHERE id = ?").run(record?.employeeId ?? `NV-EMP-${String(100 + id).padStart(4, "0")}`, id);

    const team = teamId(person.team);
    if (team !== null) {
      database.prepare("INSERT OR IGNORE INTO team_members (team_id, user_id, added_at) VALUES (?, ?, ?)").run(team, id, CREATED);
      if (person.leads) database.prepare("UPDATE teams SET lead_id = ? WHERE id = ?").run(id, team);
    }
    if (!record) continue;

    const p = record.profile;
    database
      .prepare(
        `UPDATE users SET dob = ?, nationality = ?, languages = ?, phone = ?, work_phone = ?, personal_email = ?, address = ?,
                          emergency_contact = ?, marital_status = ? WHERE id = ?`,
      )
      .run(p.dob, p.nationality, p.languages, p.phone, p.work_phone, p.personal_email, p.address, p.emergency_contact, p.marital_status, id);

    const c = record.contract;
    database
      .prepare(
        `INSERT INTO contracts (user_id, contract_ref, job_ref, offer_ref, position, reports_to, grade, monthly_salary, yearly_salary,
                                housing_allowance, transport_allowance, job_posted_on, applied_on, interviewed_on, offer_sent_on,
                                offer_accepted_on, signed_on, review_on)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '2025-10-20', '2025-11-02', '2025-11-18', '2025-12-08', '2025-12-11', '2025-12-15', '2027-01-11')`,
      )
      .run(id, c.contract_ref, c.job_ref, c.offer_ref, c.position, c.reports_to, c.grade, c.monthly_salary, c.yearly_salary, c.housing_allowance, c.transport_allowance);

    DEVICE_KINDS.forEach((kind, index) => {
      database
        .prepare("INSERT INTO devices (user_id, kind, model, asset_tag, serial, assigned_on) VALUES (?, ?, ?, ?, ?, ?)")
        .run(id, kind, record.models[index], `NV-AST-${record.assets + index}`, record.serials[index], kind === "headset" ? "2026-01-14" : "2026-01-12");
    });
    const l = record.line;
    database.prepare("INSERT INTO phone_lines (user_id, number, extension, carrier, plan, sim) VALUES (?, ?, ?, ?, ?, ?)").run(id, l.number, l.extension, l.carrier, l.plan, l.sim);
    for (const [tool, granted, expires] of ACCESS) {
      database.prepare("INSERT INTO tool_access (user_id, tool, granted_on, expires_on) VALUES (?, ?, ?, ?)").run(id, tool, granted, expires);
    }

    const policy = database.prepare(
      `INSERT INTO insurance_policies (user_id, kind, provider, plan, policy_number, card_number, network, cover, valid_from, valid_to)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, '2026-01-12', '2027-01-11')`,
    );
    policy.run(id, "medical", "Daman Health", "Enhanced Plus", record.medical.policy, record.medical.card, "Daman Network 3 · UAE", "");
    policy.run(id, "life", "Sukoon Insurance", "", record.life.policy, "", "", record.life.cover);
    database.prepare("INSERT INTO beneficiaries (user_id, name, relation, share) VALUES (?, ?, ?, 100)").run(id, record.beneficiary.name, record.beneficiary.relation);

    if (record.spouse) {
      const s = record.spouse;
      database.prepare("INSERT INTO family_members (user_id, relation, name, dob, nationality, since) VALUES (?, 'spouse', ?, ?, ?, ?)").run(id, s.name, s.dob, s.nationality, s.since);
    }
    for (const child of record.children) {
      database.prepare("INSERT INTO family_members (user_id, relation, name, dob) VALUES (?, 'child', ?, ?)").run(id, child.name, child.dob);
    }

    const leave = database.prepare("INSERT INTO leave_requests (user_id, type, part, days, amount, status) VALUES (?, ?, 'full', ?, ?, ?)");
    leave.run(id, "annual", JSON.stringify(["2027-02-15", "2027-02-16", "2027-02-17"]), 3, "approved");
    leave.run(id, "sick", JSON.stringify(["2026-11-10"]), 1, "approved");
    leave.run(id, "casual", JSON.stringify(["2027-03-04"]), 1, "pending");

    const ticket = database.prepare("INSERT INTO tickets (user_id, category, priority, subject, status, created_at) VALUES (?, ?, ?, ?, ?, ?)");
    ticket.run(id, "hardware", "low", "Replace laptop charger", "done", "2026-11-24T10:00:00.000Z");
    ticket.run(id, "access", "normal", "GitHub access for the new repo", "progress", "2026-12-03T10:00:00.000Z");
    console.log(`added ${person.email}`);
  }
});

console.log(`Done. Demo password: ${PASSWORD}`);
