import "server-only";
import { one, query, run, transaction } from "../../database/index.ts";

export type OrgEntity = { id: number; name: string };
export type OrgTeam = { id: number; name: string; description: string; entity_id: number | null; parent_id: number | null; lead_id: number | null };
export type OrgPerson = { id: number; name: string; email: string; office: string; role: string; department: string; team_id: number | null };
export type Organisation = { entities: OrgEntity[]; teams: OrgTeam[]; people: OrgPerson[] };

/**
 * The whole company in one read: entities, teams and people. Each person has one home team, their first membership;
 * the org chart, the lists and the move form all work from that.
 */
export async function getOrganisation(): Promise<Organisation> {
  const [entities, teams, people] = await Promise.all([
    query<OrgEntity>("SELECT id, name FROM entities ORDER BY id"),
    query<OrgTeam>("SELECT id, name, description, entity_id, parent_id, lead_id FROM teams ORDER BY id"),
    query<OrgPerson>(
      `SELECT u.id, u.full_name AS name, u.email, u.office, u.role, u.department,
              (SELECT m.team_id FROM team_members m WHERE m.user_id = u.id ORDER BY m.added_at, m.team_id LIMIT 1) AS team_id
       FROM users u ORDER BY u.id`,
    ),
  ]);
  return { entities, teams, people };
}

export async function teamNameTaken(name: string) {
  return Boolean(await one("SELECT 1 FROM teams WHERE lower(name) = lower($1)", [name]));
}

export async function teamExists(id: number) {
  return Boolean(await one("SELECT 1 FROM teams WHERE id = $1", [id]));
}

export async function entityExists(id: number) {
  return Boolean(await one("SELECT 1 FROM entities WHERE id = $1", [id]));
}

/** Puts a person in exactly one team (or none). They stop leading any other team, since a lead belongs to their team. */
async function placePerson(personId: number, teamId: number | null) {
  await run("DELETE FROM team_members WHERE user_id = $1", [personId]);
  await run("UPDATE teams SET lead_id = NULL WHERE lead_id = $1 AND id IS DISTINCT FROM $2", [personId, teamId]);
  if (teamId !== null) await run("INSERT INTO team_members (team_id, user_id) VALUES ($1, $2)", [teamId, personId]);
}

export async function movePerson(personId: number, teamId: number | null) {
  await transaction(() => placePerson(personId, teamId));
}

/** Creates a team under an entity or another team. The lead joins it and leads only this team from now on. */
export function createTeam(team: { name: string; description: string; entityId: number | null; parentId: number | null; leadId: number | null }, createdBy: number) {
  return transaction(async () => {
    // A sub-team belongs to the same entity as the team above it.
    const entityId = team.parentId !== null
      ? ((await one<{ entity_id: number | null }>("SELECT entity_id FROM teams WHERE id = $1", [team.parentId]))?.entity_id ?? null)
      : team.entityId;
    const { id } = (await one<{ id: number }>(
      "INSERT INTO teams (entity_id, parent_id, name, description, lead_id, created_by) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
      [entityId, team.parentId, team.name, team.description, team.leadId, createdBy],
    ))!;
    if (team.leadId !== null) {
      await placePerson(team.leadId, id);
      await run("UPDATE teams SET lead_id = $1 WHERE id = $2", [team.leadId, id]);
      // Leading a team makes a member a manager; admins stay admins.
      await run("UPDATE users SET role = 'manager' WHERE id = $1 AND role = 'member'", [team.leadId]);
    }
    return id;
  });
}

export async function addToTeam(personId: number, teamId: number | null) {
  await movePerson(personId, teamId);
}

export async function emailTaken(email: string) {
  return Boolean(await one("SELECT 1 FROM users WHERE lower(email) = lower($1)", [email]));
}

/**
 * Adds a new colleague to a team. They get a password nobody knows, so they sign in for the first time through the
 * password reset email the caller sends them.
 */
export function createPerson(person: { name: string; email: string; office: string; teamId: number | null; passwordHash: string }) {
  return transaction(async () => {
    const { id } = (await one<{ id: number }>(
      "INSERT INTO users (employee_id, full_name, email, password_hash, office, email_verified_at) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id",
      [`pending-${person.email}`, person.name, person.email, person.passwordHash, person.office, new Date().toISOString()],
    ))!;
    await run("UPDATE users SET employee_id = $1 WHERE id = $2", [`NV-${String(id).padStart(4, "0")}`, id]);
    await placePerson(id, person.teamId);
    return id;
  });
}
