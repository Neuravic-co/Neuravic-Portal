import type { Metadata } from "next";
import Link from "next/link";
import { AddToolForm } from "@nfe/components/tools/add-tool-form";
import { ToolCard, type TagTone } from "@nfe/components/tools/tool-card";
import { canManage } from "@nbe/auth/roles";
import { requireUser } from "@nbe/auth/session";
import { daysUntil, shortDate } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { listTools, type Tool } from "@nbe/services/tools";

export const metadata: Metadata = { title: "Tools added" };

const FRESH_DAYS = 14;

export default async function ToolsAddedPage() {
  const user = await requireUser();
  const { t, locale, local, num } = await getI18n();
  const added = (await listTools())
    .filter((tool): tool is Tool & { added_on: string } => Boolean(tool.added_on))
    .sort((a, b) => b.added_on.localeCompare(a.added_on));
  const fresh = (tool: { added_on: string }) => daysUntil(tool.added_on) > -FRESH_DAYS;

  // Newest month first, each with its tools newest first.
  const months = new Map<string, typeof added>();
  for (const tool of added) months.set(tool.added_on.slice(0, 7), [...(months.get(tool.added_on.slice(0, 7)) ?? []), tool]);

  const tagOf = (tool: Tool & { added_on: string }): [string, TagTone] =>
    tool.added_by === user.id ? [t.byYouL, "mine"] : fresh(tool) ? [t.newL, "new"] : tool.kind === "open" ? [t.kindOpen, "quiet"] : [t.kindPaid, "paid"];

  return (
    <div className="col gap-28">
      <div className="band band--stacked">
        <div className="section-head section-head--split">
          <div className="col band__title">
            <h1 className="h1">{t.toolsAddedT}</h1>
            <p className="muted">{t.toolsAddedSub}</p>
          </div>
          <Link href="/tools" className="btn-2">
            <span className="flip">←</span>
            {t.backTools}
          </Link>
        </div>
        <div className="grid grid--4 gap-12 stats">
          <div className="stat">
            <div className="k">{t.ntTotalK}</div>
            <div className="v c-ink">{num(added.length)}</div>
          </div>
          <div className="stat">
            <div className="k">{t.ntFreshK}</div>
            <div className="v c-green">{num(added.filter(fresh).length)}</div>
          </div>
          <div className="stat">
            <div className="k">{t.ttOpen}</div>
            <div className="v c-green">{num(added.filter((tool) => tool.kind === "open").length)}</div>
          </div>
          <div className="stat">
            <div className="k">{t.ttPaid}</div>
            <div className="v c-blue">{num(added.filter((tool) => tool.kind === "paid").length)}</div>
          </div>
        </div>
      </div>

      {[...months].map(([month, tools]) => (
        <section key={month} className="col gap-14">
          <div className="section-head">
            <h2 className="h2">
              {t.months[Number(month.slice(5, 7)) - 1]} {month.slice(0, 4)}
            </h2>
            <span className="muted fs-14">{t.toolsN(num(tools.length))}</span>
          </div>
          <div className="grid tool-grid">
            {tools.map((tool) => {
              const [tag, tone] = tagOf(tool);
              return (
                <ToolCard
                  key={tool.id}
                  name={tool.name}
                  category={local(tool, "category")}
                  url={tool.url}
                  detail={`${t.addedOnL} ${shortDate(tool.added_on, locale)}`}
                  tag={tag}
                  tone={tone}
                />
              );
            })}
          </div>
        </section>
      ))}

      <section className="tcard tcard--spacious gap-18">
        <div className="chip-row gap-14" style={{ flexWrap: "nowrap" }}>
          <span className="icon-tile plus">+</span>
          <div className="col gap-2">
            <h2 className="h2">{t.addToolT}</h2>
            <p className="muted fs-14">{t.addToolSub}</p>
          </div>
        </div>
        {canManage(user.role) ? <AddToolForm /> : <p className="notice notice--warn notice--sm">{t.adminsAddTools}</p>}
      </section>
    </div>
  );
}
