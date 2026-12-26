import type { Metadata } from "next";
import { SupportHeader } from "@nfe/components/support/support-header";
import { LogoTile } from "@nfe/components/ui/logo-tile";
import { IT_TOOLKIT } from "@nbe/data/it-toolkit";
import { getI18n } from "@nbe/i18n/server";

export const metadata: Metadata = { title: "IT tools" };

export default async function ToolkitPage() {
  const { t, pick, num } = await getI18n();
  const groups = t.itCatList
    .map(([id, label]) => ({ id, label, items: IT_TOOLKIT.filter((tool) => tool.category === id) }))
    .filter((group) => group.items.length > 0);

  return (
    <div className="col gap-28">
      <SupportHeader current="toolkit" />
      <section className="col gap-14">
        <div className="list-head col gap-2">
          <div className="chip-row gap-12">
            <h2 className="h2">{t.toolkit}</h2>
            <span className="muted fs-14">{t.toolsN(num(IT_TOOLKIT.length))}</span>
          </div>
          <span className="muted fs-13">{t.toolkitSub}</span>
        </div>
        {groups.map((group) => (
          <div key={group.id} className="col gap-10">
            <div className="section-head">
              <strong style={{ fontSize: 15 }}>{group.label}</strong>
              <span className="muted fs-13">{num(group.items.length)}</span>
            </div>
            <div className="grid tool-grid">
              {group.items.map((tool) => (
                <a key={tool.name} className="tool tool--compact" href={tool.url} target="_blank" rel="noopener noreferrer">
                  <div className="tool__head">
                    <LogoTile name={tool.name} iconSize={24} />
                    <span className="grow">
                      <span className="nm">{tool.name}</span>
                      <span className="ct">{t.avail[tool.availability]}</span>
                    </span>
                    <span className="tool__arrow flip" aria-hidden="true">
                      ↗
                    </span>
                  </div>
                  <p className="muted fs-12" style={{ lineHeight: 1.45 }}>
                    {pick(tool.description)}
                  </p>
                </a>
              ))}
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
