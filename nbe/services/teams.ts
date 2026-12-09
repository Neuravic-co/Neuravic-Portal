import "server-only";
import { db, plain, transaction } from "../../database/index.ts";

export type OrgEntity = { id: number; name: string };
export type OrgTeam = { id: number; name: string; description: string; entity_id: number | null; parent_id: number | null; lead_id: number | null };
export type OrgPerson = { id: number; name: string; email: string; office: string; role: string; department: string; team_id: number | null };
export type Organisation = { entities: OrgEntity[]; teams: OrgTeam[]; people: OrgPerson[] };

/**
 * The whole company in one read: entities, teams and people. Each person has one home team, their first membership;
 * the org chart, the lists and the move form all work from that.
 */
export function getOrganisation(): Organisation {
  const database = db();
  const entities = plain<OrgEntity>(database.prepare("SELECT id, name FROM entities ORDER BY id").all());
  const teams = plain<OrgTeam>(database.prepare("SELECT id, name, description, entity_id, parent_id, lead_id FROM teams ORDER BY id").all());
  const people = plain<OrgPerson>(
    database
      .prepare(
        `SELECT u.id, u.full_name AS name, u.email, u.office, u.role, u.department,
                (SELECT m.team_id FROM team_members m WHERE m.user_id = u.id ORDER BY m.added_at, m.team_id LIMIT 1) AS team_id
         FROM users u ORDER BY u.id`,
      )
      .all(),
  );
  return { entities, teams, people };
}

export function teamNameTaken(name: string) {
  return Boolean(db().prepare("SELECT 1 FROM teams WHERE name = ? COLLATE NOCASE").get(name));
}

export function teamExists(id: number) {
  return Boolean(db().prepare("SELECT 1 FROM teams WHERE id = ?").get(id));
}

export function entityExists(id: number) {
  return Boolean(db().prepare("SELECT 1 FROM entities WHERE id = ?").get(id));
}

/** Puts a person in exactly one team (or none). They stop leading any other team, since a lead belongs to their team. */
function placePerson(personId: number, teamId: number | null) {
  const database = db();
  database.prepare("DELETE FROM team_members WHERE user_id = ?").run(personId);
  database.prepare("UPDATE teams SET lead_id = NULL WHERE lead_id = ? AND id IS NOT ?").run(personId, teamId);
  if (teamId !== null) database.prepare("INSERT INTO team_members (team_id, user_id) VALUES (?, ?)").run(teamId, personId);
}

export function movePerson(personId: number, teamId: number | null) {
  transaction(() => placePerson(personId, teamId));
}

/** Creates a team under an entity or another team. The lead joins it and leads only this team from now on. */
export function createTeam(team: { name: string; description: string; entityId: number | null; parentId: number | null; leadId: number | null }, createdBy: number) {
  return transaction(() => {
    const database = db();
    // A sub-team belongs to the same entity as the team above it.
    const entityId = team.parentId !== null
      ? ((database.prepare("SELECT entity_id FROM teams WHERE id = ?").get(team.parentId) as { entity_id: number | null } | undefined)?.entity_id ?? null)
      : team.entityId;
    const id = Number(
      database
        .prepare("INSERT INTO teams (entity_id, parent_id, name, description, lead_id, created_by) VALUES (?, ?, ?, ?, ?, ?)")
        .run(entityId, team.parentId, team.name, team.description, team.leadId, createdBy).lastInsertRowid,
    );
    if (team.leadId !== null) {
      placePerson(team.leadId, id);
      database.prepare("UPDATE teams SET lead_id = ? WHERE id = ?").run(team.leadId, id);
      // Leading a team makes a member a manager; admins stay admins.
      database.prepare("UPDATE users SET role = 'manager' WHERE id = ? AND role = 'member'").run(team.leadId);
    }
    return id;
  });
}

export function addToTeam(personId: number, teamId: number | null) {
  movePerson(personId, teamId);
}

export function emailTaken(email: string) {
  return Boolean(db().prepare("SELECT 1 FROM users WHERE email = ? COLLATE NOCASE").get(email));
}

/**
 * Adds a new colleague to a team. They get a password nobody knows, so they sign in for the first time through the
 * password reset email the caller sends them.
 */
export function createPerson(person: { name: string; email: string; office: string; teamId: number | null; passwordHash: string }) {
  return transaction(() => {
    const database = db();
    const id = Number(
      database
        .prepare("INSERT INTO users (employee_id, full_name, email, password_hash, office, email_verified_at) VALUES (?, ?, ?, ?, ?, ?)")
        .run(`pending-${person.email}`, person.name, person.email, person.passwordHash, person.office, new Date().toISOString()).lastInsertRowid,
    );
    database.prepare("UPDATE users SET employee_id = ? WHERE id = ?").run(`NV-${String(id).padStart(4, "0")}`, id);
    placePerson(id, person.teamId);
    return id;
  });
}
