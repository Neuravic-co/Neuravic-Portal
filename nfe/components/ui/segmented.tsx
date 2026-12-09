import Link from "next/link";

export type Segment = { href: string; label: string; count?: string; current: boolean };

/** A pill-shaped row of links where one is selected, e.g. the tab bar on Tools, Teams and Calendar. */
export function Segmented({ items, label, small = false, rounded = false }: { items: Segment[]; label: string; small?: boolean; rounded?: boolean }) {
  return (
    <nav className={`seg${small ? " seg-sm" : ""}${rounded ? " seg--rounded" : ""}`} aria-label={label}>
      {items.map((item) => (
        <Link key={item.href} href={item.href} aria-current={item.current ? "page" : undefined} scroll={false}>
          {item.label}
          {item.count !== undefined ? <span className="n">{item.count}</span> : null}
        </Link>
      ))}
    </nav>
  );
}
