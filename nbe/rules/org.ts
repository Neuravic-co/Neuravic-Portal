import { canManage } from "../auth/roles.ts";
import type { Organisation, OrgPerson, OrgTeam } from "../services/teams.ts";

/** A box on the org chart: the company, an entity or a team. */
export type ChartKind = "root" | "entity" | "team";
export type ChartNodeId = string;
export const nodeId = { root: "root", entity: (id: number) => `e${id}`, team: (id: number) => `t${id}` };

/**
 * What the viewer may see of the company, with the lookups every Teams view needs. Admins and managers see everything;
 * a member sees the entities, their own team and its people.
 */
export function orgView(org: Organisation, viewer: { id: number; role: string }, query = "") {
  const manage = canManage(viewer.role);
  const myTeamId = org.people.find((p) => p.id === viewer.id)?.team_id ?? null;
  const teams = manage ? org.teams : org.teams.filter((t) => t.id === myTeamId);
  const people = manage ? org.people : org.people.filter((p) => p.team_id !== null && p.team_id === myTeamId);
  const teamById = new Map(org.teams.map((t) => [t.id, t]));
  const visible = new Set(teams.map((t) => t.id));

  const membersOf = (teamId: number) => org.people.filter((p) => p.team_id === teamId);
  const leadOf = (team: OrgTeam) => org.people.find((p) => p.id === team.lead_id && p.team_id === team.id)?.name ?? "—";
  const teamName = (teamId: number | null) => (teamId !== null ? (teamById.get(teamId)?.name ?? null) : null);

  /** The box a team hangs from: its parent team when the viewer can see it, otherwise its entity, otherwise the company. */
  const parentOf = (team: OrgTeam): ChartNodeId =>
    team.parent_id !== null && visible.has(team.parent_id) ? nodeId.team(team.parent_id) : team.entity_id !== null ? nodeId.entity(team.entity_id) : nodeId.root;

  /** Teams in tree order: each entity's teams, then sub-teams under their parent. */
  const ordered: { team: OrgTeam; depth: number }[] = [];
  const walk = (parent: ChartNodeId, depth: number) => {
    for (const team of teams) {
      if (parentOf(team) === parent) {
        ordered.push({ team, depth });
        walk(nodeId.team(team.id), depth + 1);
      }
    }
  };
  walk(nodeId.root, 0);
  for (const entity of org.entities) walk(nodeId.entity(entity.id), 0);

  const needle = query.trim().toLowerCase();
  const personMatches = (p: OrgPerson) => !needle || `${p.name} ${p.email}`.toLowerCase().includes(needle);
  const teamMatches = (team: OrgTeam) =>
    !needle || `${team.name} ${leadOf(team)} ${team.description}`.toLowerCase().includes(needle) || membersOf(team.id).some(personMatches);

  return {
    manage,
    myTeamId,
    entities: org.entities,
    teams: ordered.map(({ team }) => team),
    ordered,
    people,
    allPeople: org.people,
    membersOf,
    leadOf,
    teamName,
    parentOf,
    teamMatches,
    personMatches,
    unassigned: manage ? org.people.filter((p) => p.team_id === null || !teamById.has(p.team_id)).length : 0,
  };
}

export type OrgView = ReturnType<typeof orgView>;
