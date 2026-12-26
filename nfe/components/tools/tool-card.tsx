import { LogoTile } from "@nfe/components/ui/logo-tile";

export type TagTone = "open" | "paid" | "external" | "mine" | "new" | "quiet";

/** A tool or portal as a card linking to its website, with a line of detail and a coloured tag at the bottom. */
export function ToolCard({ name, category, url, detail, tag, tone }: { name: string; category: string; url: string; detail: string; tag: string; tone: TagTone }) {
  return (
    <a className="tool" href={url || undefined} target="_blank" rel="noopener noreferrer">
      <div className="tool__head">
        <LogoTile name={name} iconSize={24} />
        <span className="grow">
          <span className="nm">{name}</span>
          <span className="ct">{category}</span>
        </span>
        <span className="tool__arrow flip" aria-hidden="true">
          ↗
        </span>
      </div>
      <div className="ft">
        <span className="ellipsis">{detail}</span>
        <span className={`tag tag--${tone}`}>{tag}</span>
      </div>
    </a>
  );
}
