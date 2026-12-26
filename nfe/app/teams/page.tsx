import Link from "next/link";
import { AddPersonForm, CreateTeamForm, MovePersonForm } from "@nfe/components/teams/manage-forms";
import { TeamsHeader } from "@nfe/components/teams/teams-header";
import { requireUser } from "@nbe/auth/session";
import { initials } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { nodeId, orgView } from "@nbe/rules/org";
import { getOrganisation } from "@nbe/services/teams";

export const metadata = { title: "Teams" };

export default async function TeamsPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const user = await requireUser();
  const { t, num } = await getI18n();
  const query = (await searchParams).q?.slice(0, 80) ?? "";
  const org = orgView(await getOrganisation(), user, query);

  const shown = org.teams.filter(org.teamMatches);
  const most = Math.max(1, ...org.teams.map((team) => org.membersOf(team.id).length));
  const dash = (depth: number) => "— ".repeat(depth);

  const teamOptions = org.ordered.map(({ team, depth }) => ({ id: String(team.id), label: `${dash(depth)}${team.name}` }));
  const parentOptions = org.entities.flatMap((entity) => [
    { id: `e${entity.id}`, label: `${entity.name} (${t.entityWord})` },
    ...org.ordered.filter(({ team }) => team.entity_id === entity.id).map(({ team, depth }) => ({ id: `t${team.id}`, label: `${dash(depth + 1)}${team.name}` })),
  ]);
  const personOptions = org.allPeople.map((p) => ({ id: String(p.id), label: `${p.name} · ${org.teamName(p.team_id) ?? t.noTeam}` }));
  const leadOptions = org.allPeople.map((p) => ({ id: String(p.id), label: p.name }));

  return (
    <div className="col gap-28">
      <TeamsHeader current="list" org={org} query={query} />

      {org.manage ? null : <p className="muted fs-14">{t.userOnlyNote}</p>}

      {shown.length > 0 ? (
        <div className="grid grid--3 team-cards">
          {shown.map((team) => {
            const members = org.membersOf(team.id);
            const mine = team.id === org.myTeamId;
            return (
              <div key={team.id} className="tcard tcard--roomy team-card">
                <div className="team-card__head">
                  <span className={`icon-tile team-card__mark${mine ? " team-card__mark--mine" : ""}`}>{initials(team.name)}</span>
                  <span className="grow">
                    <strong className="team-card__name">{team.name}</strong>
                    <span className="muted fs-13">
                      {t.managerWord}: {org.leadOf(team)}
                    </span>
                  </span>
                  {mine ? <span className="pill">{t.yourTeamTag}</span> : null}
                </div>
                {team.description ? <div className="muted fs-14 lh">{team.description}</div> : null}
                <div className="col gap-6">
                  <div className="team-card__count">
                    <span className="muted">{t.headcountT}</span>
                    <strong>{num(members.length)}</strong>
                  </div>
                  <div className="bar">
                    <span style={{ width: `${Math.round((members.length / most) * 100)}%` }} />
                  </div>
                </div>
                <div className="team-card__foot">
                  <div className="avatar-stack" dir="ltr">
                    {members.slice(0, 4).map((person) => (
                      <span key={person.id} className="avatar-stack__item">
                        {initials(person.name)}
                      </span>
                    ))}
                    {members.length > 4 ? <span className="muted fs-12 avatar-stack__more">+{num(members.length - 4)}</span> : null}
                  </div>
                  <Link href={`/teams/chart?node=${nodeId.team(team.id)}`} className="link-btn link-btn--sm">
                    {t.openChart} →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="muted">{t.noMatch}</p>
      )}

      <section className="col gap-14">
        <div className="section-head">
          <h2 className="h2">{t.entitiesT}</h2>
        </div>
        <div className="grid grid--2">
          {org.entities.map((entity) => {
            const teams = org.teams.filter((team) => org.parentOf(team) === nodeId.entity(entity.id));
            const people = teams.reduce((sum, team) => sum + org.membersOf(team.id).length, 0);
            return (
              <div key={entity.id} className="tcard tcard--row entity-card">
                <span className="entity-card__mark">{initials(entity.name)}</span>
                <span className="grow">
                  <strong className="entity-card__name">{entity.name}</strong>
                  <span className="entity-card__sub">{teams.length ? `${num(teams.length)} ${t.teamsWordL} · ${num(people)} ${t.membersWord}` : t.emptyForNow}</span>
                </span>
                <span className="pill entity-card__pill">{t.entityWord}</span>
              </div>
            );
          })}
        </div>
      </section>

      {org.manage ? (
        <section className="col gap-14">
          <div className="section-head">
            <h2 className="h2">{t.manageT}</h2>
            <span className="pill">{t.adminOnlyL}</span>
          </div>
          <div className="grid grid--3 manage-grid">
            <AddPersonForm teams={teamOptions} />
            <CreateTeamForm parents={parentOptions} people={leadOptions} />
            <MovePersonForm people={personOptions} teams={[...teamOptions, { id: "", label: t.noTeamOpt }]} />
          </div>
        </section>
      ) : (
        <p className="muted">{t.cantAddNote}</p>
      )}
    </div>
  );
}
