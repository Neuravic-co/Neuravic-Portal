import { OrgChart, ResetLayoutButton, type ChartNode } from "@nfe/components/teams/org-chart";
import { TeamsHeader } from "@nfe/components/teams/teams-header";
import { canManage } from "@nbe/auth/roles";
import { requireUser } from "@nbe/auth/session";
import { initials } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { nodeId, orgView } from "@nbe/rules/org";
import { getOrganisation } from "@nbe/services/teams";

export const metadata = { title: "Org chart" };

export default async function ChartPage({ searchParams }: { searchParams: Promise<{ q?: string; node?: string }> }) {
  const user = await requireUser();
  const { t, num } = await getI18n();
  const params = await searchParams;
  const query = params.q?.slice(0, 80) ?? "";
  const org = orgView(await getOrganisation(), user, query);

  const teamsCount = (n: number) => `${num(n)} ${t.teamsWordL}`;
  const childTeams = (parent: string) => org.teams.filter((team) => org.parentOf(team) === parent);
  const memberCount = (n: number) => `${num(n)} ${n === 1 ? t.memberWord : t.membersWord}`;

  const nodes: ChartNode[] = [
    {
      id: nodeId.root,
      parent: null,
      kind: "root",
      name: "Neuravic",
      sub: t.companyWord,
      extra: teamsCount(org.teams.length),
      ini: "N",
      match: true,
      detail: {
        kind: t.companyWord,
        desc: t.allTeams2(num(org.teams.length), num(org.people.length)),
        list: org.entities.map((entity) => {
          const n = childTeams(nodeId.entity(entity.id)).length;
          return { name: entity.name, sub: n ? teamsCount(n) : t.emptyForNow, ini: initials(entity.name) };
        }),
      },
    },
    ...org.entities.map((entity): ChartNode => {
      const teams = childTeams(nodeId.entity(entity.id));
      return {
        id: nodeId.entity(entity.id),
        parent: nodeId.root,
        kind: "entity",
        name: entity.name,
        sub: t.entityWord,
        extra: teams.length ? teamsCount(teams.length) : t.emptyForNow,
        ini: initials(entity.name),
        match: true,
        detail: {
          kind: t.entityWord,
          desc: teams.length ? "" : t.emptyForNow,
          list: teams.map((team) => ({ name: team.name, sub: `${t.managerWord}: ${org.leadOf(team)}`, ini: initials(team.name) })),
        },
      };
    }),
    ...org.teams.map((team): ChartNode => {
      const members = org.membersOf(team.id);
      const parent = org.parentOf(team);
      const parentName = parent.startsWith("t") ? org.teamName(Number(parent.slice(1))) : org.entities.find((e) => nodeId.entity(e.id) === parent)?.name;
      return {
        id: nodeId.team(team.id),
        parent,
        kind: "team",
        name: team.name,
        sub: `${t.managerWord}: ${org.leadOf(team)}`,
        extra: memberCount(members.length),
        ini: initials(team.name),
        match: org.teamMatches(team),
        detail: {
          kind: parentName ?? t.topShort,
          lead: org.leadOf(team),
          desc: team.description,
          list: members.map((p) => ({ name: p.name, sub: p.id === team.lead_id ? t.managerWord : canManage(p.role) ? t.roleAdmin : t.roleUser, ini: initials(p.name) })),
        },
      };
    }),
  ];

  const glance = org.teams.filter(org.teamMatches).map((team) => ({
    node: nodeId.team(team.id),
    name: team.name,
    lead: org.leadOf(team),
    ini: initials(team.name),
    count: num(org.membersOf(team.id).length),
  }));
  const columns = [t.companyWord, t.entityWord, t.nav.teams, ...Array.from({ length: 6 }, (_, i) => `${t.levelWord} ${num(i + 1)}`)];

  return (
    <div className="col gap-28">
      <TeamsHeader
        current="chart"
        org={org}
        query={query}
        aside={
          <div className="teams-tabs__aside">
            <span className="muted fs-13">{t.dragHint}</span>
            <ResetLayoutButton />
          </div>
        }
      />
      <OrgChart nodes={nodes} glance={glance} columns={columns} initial={params.node} />
    </div>
  );
}
