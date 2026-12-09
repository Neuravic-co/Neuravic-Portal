import { Segmented } from "@nfe/components/ui/segmented";
import { getI18n } from "@nbe/i18n/server";
import type { OrgView } from "@nbe/rules/org";

export type TeamsTab = "list" | "chart" | "people";

const PATHS: Record<TeamsTab, string> = { list: "/teams", chart: "/teams/chart", people: "/teams/people" };

/** The band with the company figures and the search box, then the Teams tabs. `aside` sits at the end of the tabs row. */
export async function TeamsHeader({ current, org, query, aside }: { current: TeamsTab; org: OrgView; query: string; aside?: React.ReactNode }) {
  const { t, num } = await getI18n();
  const withQuery = (path: string) => (query ? `${path}?q=${encodeURIComponent(query)}` : path);
  const tabs: { id: TeamsTab; label: string; count?: number }[] = [
    { id: "list", label: t.tmList, count: org.teams.length },
    { id: "chart", label: t.tmChart },
    { id: "people", label: t.tmPeople, count: org.people.length },
  ];

  return (
    <>
      <div className="band">
        <div className="col band__title">
          <h1 className="h1">{t.teamsTitle}</h1>
          <p className="muted">{t.teamsSub}</p>
          <div className="grid grid--4 gap-10 teams-stats">
            <div className="stat">
              <div className="k">{t.statEntities}</div>
              <div className="v c-ink">{num(org.entities.length)}</div>
            </div>
            <div className="stat">
              <div className="k">{t.statTeams}</div>
              <div className="v c-blue">{num(org.teams.length)}</div>
            </div>
            <div className="stat">
              <div className="k">{t.statPeople}</div>
              <div className="v c-ink">{num(org.people.length)}</div>
            </div>
            <div className="stat">
              <div className="k">{t.statFree}</div>
              <div className="v c-amber">{num(org.unassigned)}</div>
            </div>
          </div>
        </div>
        <form action={PATHS[current]} className="col gap-8 teams-search" role="search">
          <label className="lbl">
            <span className="muted fs-13">{t.searchTeams}</span>
            <input type="search" name="q" className="fld fld--pill" placeholder={t.searchTeamsPh} defaultValue={query} />
          </label>
        </form>
      </div>
      <div className="teams-tabs">
        <Segmented
          label={t.teamsTitle}
          items={tabs.map((tab) => ({ href: withQuery(PATHS[tab.id]), label: tab.label, count: tab.count === undefined ? undefined : num(tab.count), current: tab.id === current }))}
        />
        {aside}
      </div>
    </>
  );
}
