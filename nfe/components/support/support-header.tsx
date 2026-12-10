import { Segmented } from "@nfe/components/ui/segmented";
import { requireUser } from "@nbe/auth/session";
import { IT_TOOLKIT } from "@nbe/data/it-toolkit";
import { getI18n } from "@nbe/i18n/server";
import { listTickets } from "@nbe/services/tickets";

export type SupportTab = "main" | "issues" | "toolkit" | "mobile";

/** The band with the system status and ticket figures, and the Support tabs. */
export async function SupportHeader({ current }: { current: SupportTab }) {
  const user = await requireUser();
  const { t, num } = await getI18n();
  const open = (await listTickets(user.id)).filter((ticket) => ticket.status !== "done").length;
  const tabs: { id: SupportTab; href: string; label: string; count?: number }[] = [
    { id: "main", href: "/support", label: t.sup2.tMain },
    { id: "issues", href: "/support/issues", label: t.sup2.tIssues, count: open || undefined },
    { id: "toolkit", href: "/support/toolkit", label: t.stKit, count: IT_TOOLKIT.length },
    { id: "mobile", href: "/support/mobile", label: t.sup2.tMobile },
  ];

  return (
    <>
      <div className="band">
        <div className="col band__title">
          <h1 className="h1">{t.supTitle}</h1>
          <p className="muted">{t.supHeroNote}</p>
          <span className="systems-ok">
            <span className="systems-ok__dot" />
            {t.allSystemsOk}
          </span>
        </div>
        <div className="band__figures">
          <div className="stat">
            <div className="k">{t.openTicketsK}</div>
            <div className="v c-blue">{num(open)}</div>
          </div>
          <div className="stat">
            <div className="k">{t.firstReplyK}</div>
            <div className="v c-ink">{t.firstReplyV}</div>
          </div>
          <div className="stat">
            <div className="k">{t.hoursK}</div>
            <div className="v c-ink">{t.hoursV}</div>
          </div>
        </div>
      </div>
      <div className="center">
        <Segmented
          label={t.supTitle}
          items={tabs.map((tab) => ({ href: tab.href, label: tab.label, count: tab.count === undefined ? undefined : num(tab.count), current: tab.id === current }))}
        />
      </div>
    </>
  );
}
