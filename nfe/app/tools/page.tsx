import type { Metadata } from "next";
import Link from "next/link";
import { ToolCard } from "@nfe/components/tools/tool-card";
import { Segmented } from "@nfe/components/ui/segmented";
import { EXTERNAL_PORTALS, type PortalAccess } from "@nbe/data/external-portals";
import { getI18n } from "@nbe/i18n/server";
import { listTools, type Tool, type ToolGroup, type ToolKind } from "@nbe/services/tools";

export const metadata: Metadata = { title: "Tools" };

type Filter = "all" | "open" | "paid" | "external";
type Params = { filter?: string; group?: string; open?: string; paid?: string };

const FILTERS: Filter[] = ["all", "open", "paid", "external"];
const ACCESS: PortalAccess[] = ["sso", "admin", "fin", "hr"];

/** Builds a Tools URL from the current choices with some of them changed. */
function toolsUrl(current: Params, change: Params) {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries({ ...current, ...change })) if (value) params.set(key, value);
  const query = params.toString();
  return query ? `/tools?${query}` : "/tools";
}

export default async function ToolsPage({ searchParams }: { searchParams: Promise<Params> }) {
  const params = await searchParams;
  const { t, local, num, pick } = await getI18n();
  const filter: Filter = FILTERS.includes(params.filter as Filter) ? (params.filter as Filter) : "all";
  const group: ToolGroup = params.group === "other" ? "other" : "ai";
  // "View more" shows another page of cards; the first page is smaller when both sections are on screen.
  const step = filter === "all" ? 12 : 24;
  const limit = (value: string | undefined) => Math.max(step, Number(value) || step);

  const tools = await listTools();
  const count = (kind?: ToolKind, inGroup?: ToolGroup) => tools.filter((tool) => (!kind || tool.kind === kind) && (!inGroup || tool.group === inGroup)).length;
  const recent = tools.filter((tool) => tool.added_on).length;
  const kindFilter = filter === "open" || filter === "paid" ? filter : undefined;
  const current = { filter: filter === "all" ? undefined : filter, group: group === "ai" ? undefined : group };

  const section = (kind: ToolKind, key: "open" | "paid") => {
    const all = tools.filter((tool) => tool.kind === kind && tool.group === group);
    const shown = limit(params[key]);
    return { all, list: all.slice(0, shown), shown, rest: Math.max(0, all.length - shown) };
  };
  const card = (tool: Tool) => (
    <ToolCard
      key={tool.id}
      name={tool.name}
      category={local(tool, "category")}
      url={tool.url}
      detail={tool.licence}
      tag={tool.kind === "open" ? t.kindOpen : t.kindPaid}
      tone={tool.kind}
    />
  );

  return (
    <div className="col gap-28">
      <div className="band band--stacked">
        <div className="col band__title">
          <h1 className="h1">{t.toolsTitle}</h1>
          <p className="muted">{t.toolsSub}</p>
        </div>
        <div className="grid grid--5 gap-12 stats">
          <div className="stat">
            <div className="k">{t.ttAll}</div>
            <div className="v">{num(tools.length)}</div>
          </div>
          <div className="stat">
            <div className="k">{t.ttOpen}</div>
            <div className="v c-green">{num(count("open"))}</div>
          </div>
          <div className="stat">
            <div className="k">{t.ttPaid}</div>
            <div className="v c-blue">{num(count("paid"))}</div>
          </div>
          <div className="stat">
            <div className="k">{t.ttExt}</div>
            <div className="v c-amber">{num(EXTERNAL_PORTALS.length)}</div>
          </div>
          <Link href="/tools/new" className="stat">
            <div className="k">{t.toolsAddedT}</div>
            <div className="v">
              {num(recent)} <span className="stat__arrow flip">→</span>
            </div>
          </Link>
        </div>
      </div>

      <div className="center">
        <Segmented
          label={t.toolTabs}
          items={[
            { id: "all" as Filter, label: t.ttAll, n: tools.length },
            { id: "open" as Filter, label: t.ttOpen, n: count("open") },
            { id: "paid" as Filter, label: t.ttPaid, n: count("paid") },
            { id: "external" as Filter, label: t.ttExt, n: EXTERNAL_PORTALS.length },
          ].map((item) => ({
            href: toolsUrl({}, { filter: item.id === "all" ? undefined : item.id, group: current.group }),
            label: item.label,
            count: num(item.n),
            current: filter === item.id,
          }))}
        />
      </div>

      {filter === "external" ? (
        <section className="col gap-14">
          <div className="section-head section-head--split list-head">
            <div className="col gap-2">
              <div className="chip-row gap-10">
                <span className="swatch" style={{ background: "#D97706" }} />
                <h2 className="h2">{t.extTitle}</h2>
                <span className="muted fs-14">{num(EXTERNAL_PORTALS.length)}</span>
              </div>
              <span className="muted fs-13">{t.extSub}</span>
            </div>
            <div className="chip-row gap-16 fs-13 muted">
              {ACCESS.map((access) => (
                <span key={access} className="chip-row gap-6">
                  <span className="tag tag--paid">{t.accShort[access]}</span>
                  {num(EXTERNAL_PORTALS.filter((portal) => portal.access === access).length)}
                </span>
              ))}
            </div>
          </div>
          <div className="grid tool-grid">
            {EXTERNAL_PORTALS.map((portal) => (
              <ToolCard key={portal.name} name={portal.name} category={pick(portal.category)} url={portal.url} detail={t.acc[portal.access]} tag={t.extPill} tone="external" />
            ))}
          </div>
        </section>
      ) : (
        <>
          <div className="section-head section-head--split list-head" style={{ alignItems: "center" }}>
            <div className="col gap-2">
              <strong style={{ fontSize: 15 }}>{t.ttTitle[filter]}</strong>
              <span className="muted fs-13">{t.ttSub[filter]}</span>
            </div>
            <Segmented
              small
              label={t.toolGroup}
              items={(["ai", "other"] as ToolGroup[]).map((id) => ({
                href: toolsUrl(current, { group: id === "ai" ? undefined : id, open: undefined, paid: undefined }),
                label: `${id === "ai" ? t.groupAi : t.groupOther} · ${num(count(kindFilter, id))}`,
                current: group === id,
              }))}
            />
          </div>
          {(["open", "paid"] as const)
            .filter((kind) => filter === "all" || filter === kind)
            .map((kind) => {
              const { all, list, shown, rest } = section(kind, kind);
              return (
                <section key={kind} className="col gap-14">
                  <div className="chip-row gap-10">
                    <span className="swatch" style={{ background: kind === "open" ? "#16A34A" : "var(--blue)" }} />
                    <h2 className="h2">{kind === "open" ? t.kindOpen : t.kindPaid}</h2>
                    <span className="muted fs-14">{num(all.length)}</span>
                  </div>
                  {list.length > 0 ? <div className="grid tool-grid">{list.map(card)}</div> : <p className="empty">{t.noTools}</p>}
                  {rest > 0 ? (
                    <div className="center">
                      <Link className="btn-2 btn--wide" href={toolsUrl(current, { [kind]: String(shown + step) })} scroll={false}>
                        {t.viewMore} ({num(rest)})
                      </Link>
                    </div>
                  ) : shown > step ? (
                    <div className="center">
                      <Link className="btn-2 btn--wide" href={toolsUrl(current, { [kind]: undefined })} scroll={false}>
                        {t.showLess}
                      </Link>
                    </div>
                  ) : null}
                </section>
              );
            })}
        </>
      )}
    </div>
  );
}
