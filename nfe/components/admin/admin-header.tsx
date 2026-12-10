import { Segmented } from "@nfe/components/ui/segmented";
import { getI18n } from "@nbe/i18n/server";
import { accountCounts, listAudit } from "@nbe/services/admin";

export type AdminTab = "people" | "audit";

const PATHS: Record<AdminTab, string> = { people: "/admin/people", audit: "/admin/audit" };

/** The band with the figures that matter to an admin, the Admin tabs, and the result of the last action. */
export async function AdminHeader({ current, message }: { current: AdminTab; message?: string }) {
  const { t, num } = await getI18n();
  const [{ total, blocked }, { total: events }] = await Promise.all([accountCounts(), listAudit()]);
  const labels: Record<AdminTab, string> = { people: t.admin.tabPeople, audit: t.admin.tabAudit };
  const figures = [
    { k: t.admin.figTotal, v: total, className: "c-ink" },
    { k: t.admin.figBlocked, v: blocked, className: blocked > 0 ? "c-rose" : "c-green" },
    { k: t.admin.figEvents, v: events, className: "c-blue" },
  ];

  return (
    <>
      <div className="band">
        <div className="col band__title">
          <h1 className="h1">{t.admin.title}</h1>
          <p className="muted">{t.admin.sub}</p>
        </div>
        <div className="band__figures">
          {figures.map((figure) => (
            <div key={figure.k} className="stat stat--narrow">
              <div className="k">{figure.k}</div>
              <div className={`v ${figure.className}`}>{num(figure.v)}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="center">
        <Segmented label={t.admin.title} items={(Object.keys(PATHS) as AdminTab[]).map((tab) => ({ href: PATHS[tab], label: labels[tab], current: tab === current }))} />
      </div>
      {message ? (
        <div className="notice notice--ok" role="status">
          {message}
        </div>
      ) : null}
    </>
  );
}
