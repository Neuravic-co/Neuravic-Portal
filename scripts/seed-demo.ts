/**
 * Fills a development database with the sample people and records from the design, so every screen has something to
 * show. Run it with `npm run seed:demo`. It refuses to run in production and skips anyone who already exists.
 *
 * Every demo account uses the password in DEMO_PASSWORD (default below). Sign in as zeyad.wael@neuravic.com (admin)
 * or mohamed.abssam@neuravic.com (member).
 */
import { closeDatabase, one, run, transaction } from "../database/index.ts";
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

const passwordHash = await hashPassword(PASSWORD);
const teamId = async (name: string) => (await one<{ id: number }>("SELECT id FROM teams WHERE name = $1", [name]))?.id ?? null;

/** Fills one table row from an object whose keys are column names (all written in this file, never from input). */
async function insert(table: string, row: Record<string, string | number | null>) {
  const columns = Object.keys(row);
  const places = columns.map((_, index) => `$${index + 1}`);
  await run(`INSERT INTO ${table} (${columns.join(", ")}) VALUES (${places.join(", ")})`, Object.values(row));
}

await transaction(async () => {
  for (const person of PEOPLE) {
    if (await one("SELECT 1 FROM users WHERE email = $1", [person.email])) {
      console.log(`skip ${person.email} (exists)`);
      continue;
    }
    const record = RECORDS[person.email as keyof typeof RECORDS];
    const { id } = (await one<{ id: number }>(
      `INSERT INTO users (employee_id, full_name, email, password_hash, job_title, department, office, role, created_at,
                          email_verified_at, password_changed_at, start_date)
       VALUES ($1, $2, $3, $4, $5, 'Engineering', $6, $7, $8, $8, $8, '2026-01-12') RETURNING id`,
      [`pending-${person.email}`, person.name, person.email, passwordHash, person.job, person.office, person.role, CREATED],
    ))!;
    await run("UPDATE users SET employee_id = $1 WHERE id = $2", [record?.employeeId ?? `NV-EMP-${String(100 + id).padStart(4, "0")}`, id]);

    const team = await teamId(person.team);
    if (team !== null) {
      await run("INSERT INTO team_members (team_id, user_id, added_at) VALUES ($1, $2, $3) ON CONFLICT DO NOTHING", [team, id, CREATED]);
      if (person.leads) await run("UPDATE teams SET lead_id = $1 WHERE id = $2", [id, team]);
    }
    if (!record) continue;

    const p = record.profile;
    await run(
      `UPDATE users SET dob = $1, nationality = $2, languages = $3, phone = $4, work_phone = $5, personal_email = $6, address = $7,
                        emergency_contact = $8, marital_status = $9 WHERE id = $10`,
      [p.dob, p.nationality, p.languages, p.phone, p.work_phone, p.personal_email, p.address, p.emergency_contact, p.marital_status, id],
    );

    await insert("contracts", {
      user_id: id,
      ...record.contract,
      job_posted_on: "2025-10-20",
      applied_on: "2025-11-02",
      interviewed_on: "2025-11-18",
      offer_sent_on: "2025-12-08",
      offer_accepted_on: "2025-12-11",
      signed_on: "2025-12-15",
      review_on: "2027-01-11",
    });

    for (const [index, kind] of DEVICE_KINDS.entries()) {
      await insert("devices", {
        user_id: id,
        kind,
        model: record.models[index],
        asset_tag: `NV-AST-${record.assets + index}`,
        serial: record.serials[index],
        assigned_on: kind === "headset" ? "2026-01-14" : "2026-01-12",
      });
    }
    await insert("phone_lines", { user_id: id, ...record.line });
    for (const [tool, granted_on, expires_on] of ACCESS) await insert("tool_access", { user_id: id, tool, granted_on, expires_on });

    const validity = { valid_from: "2026-01-12", valid_to: "2027-01-11" };
    await insert("insurance_policies", {
      user_id: id, kind: "medical", provider: "Daman Health", plan: "Enhanced Plus", policy_number: record.medical.policy,
      card_number: record.medical.card, network: "Daman Network 3 · UAE", ...validity,
    });
    await insert("insurance_policies", { user_id: id, kind: "life", provider: "Sukoon Insurance", policy_number: record.life.policy, cover: record.life.cover, ...validity });
    await insert("beneficiaries", { user_id: id, ...record.beneficiary, share: 100 });

    if (record.spouse) await insert("family_members", { user_id: id, relation: "spouse", ...record.spouse });
    for (const child of record.children) await insert("family_members", { user_id: id, relation: "child", ...child });

    const leave = (type: string, days: string[], status: string) =>
      insert("leave_requests", { user_id: id, type, part: "full", days: JSON.stringify(days), amount: days.length, status });
    await leave("annual", ["2027-02-15", "2027-02-16", "2027-02-17"], "approved");
    await leave("sick", ["2026-11-10"], "approved");
    await leave("casual", ["2027-03-04"], "pending");

    await insert("tickets", { user_id: id, category: "hardware", priority: "low", subject: "Replace laptop charger", status: "done", created_at: "2026-11-24T10:00:00.000Z" });
    await insert("tickets", { user_id: id, category: "access", priority: "normal", subject: "GitHub access for the new repo", status: "progress", created_at: "2026-12-03T10:00:00.000Z" });
    console.log(`added ${person.email}`);
  }
});

await closeDatabase();
console.log(`Done. Demo password: ${PASSWORD}`);
