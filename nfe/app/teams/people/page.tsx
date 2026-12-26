import { TeamsHeader } from "@nfe/components/teams/teams-header";
import { canManage } from "@nbe/auth/roles";
import { requireUser } from "@nbe/auth/session";
import { initials } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { orgView } from "@nbe/rules/org";
import { getOrganisation } from "@nbe/services/teams";

export const metadata = { title: "People" };

function Bars({ title, rows }: { title: string; rows: { name: string; n: string; pct: number }[] }) {
  return (
    <section className="tcard tcard--roomy gap-12 people-bars">
      <span className="eyebrow">{title}</span>
      {rows.map((row) => (
        <div key={row.name} className="col people-bars__row">
          <div className="people-bars__label">
            <span>{row.name}</span>
            <strong>{row.n}</strong>
          </div>
          <div className="bar">
            <span style={{ width: `${row.pct}%` }} />
          </div>
        </div>
      ))}
    </section>
  );
}

export default async function PeoplePage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser();
  const { t, num } = await getI18n();
  const query = (await searchParams).q?.slice(0, 80) ?? "";
  const org = orgView(await getOrganisation(), user, query);

  const total = Math.max(1, org.people.length);
  const most = Math.max(1, ...org.teams.map((team) => org.membersOf(team.id).length));
  const managers = org.people.filter((p) => canManage(p.role)).length;
  const offices = Object.entries(t.offices) as [string, string][];
  const officeOf = (id: string) => t.offices[id as keyof typeof t.offices] ?? "—";
  const rows = org.people.filter(org.personMatches);

  return (
    <div className="col gap-28">
      <TeamsHeader current="people" org={org} query={query} />

      <div className="row-wrap gap-16">
        <Bars title={t.byTeamT} rows={org.teams.map((team) => ({ name: team.name, n: num(org.membersOf(team.id).length), pct: Math.round((org.membersOf(team.id).length / most) * 100) }))} />
        <Bars
          title={t.byOfficeT}
          rows={offices.map(([id, name]) => {
            const n = org.people.filter((p) => p.office === id).length;
            return { name, n: num(n), pct: Math.round((n / total) * 100) };
          })}
        />
        <Bars
          title={t.byRoleT}
          rows={[
            { name: t.roleAdmin, n: num(managers), pct: Math.round((managers / total) * 100) },
            { name: t.roleUser, n: num(org.people.length - managers), pct: Math.round(((org.people.length - managers) / total) * 100) },
          ]}
        />
      </div>

      {rows.length > 0 ? (
        <div className="tcard people-table">
          <div className="tbl">
            <div>
              <div className="trow g5 thead">
                <span>{t.colPerson}</span>
                <span>{t.colTeamP}</span>
                <span>{t.colOffice}</span>
                <span>{t.colRole}</span>
                <span>{t.colDept}</span>
              </div>
              {rows.map((person) => (
                <div key={person.id} className="trow g5">
                  <span className="people-table__person">
                    <span className="avatar avatar--sm">{initials(person.name)}</span>
                    <span className="grow">
                      <strong className="ellipsis">{person.name}</strong>
                      <span className="muted fs-13">{person.email}</span>
                    </span>
                  </span>
                  <span>{org.teamName(person.team_id) ?? t.noTeam}</span>
                  <span>{officeOf(person.office)}</span>
                  <span>{canManage(person.role) ? t.roleAdmin : t.roleUser}</span>
                  <span className="muted">{person.department || "—"}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="muted">{t.noMatch}</p>
      )}
    </div>
  );
}
