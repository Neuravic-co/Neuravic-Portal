import Link from "next/link";

/** A holiday in a list: a coloured date tile, its name and which office it applies to. Opens it on the calendar. */
export function HolidayRow({ href, day, month, name, meta, color }: { href: string; day: string; month: string; name: string; meta: string; color: string }) {
  return (
    <Link href={href} className="holiday-row" scroll={false}>
      <span className="holiday-row__tile" style={{ background: color }}>
        <strong>{day}</strong>
        <span>{month}</span>
      </span>
      <span className="grow">
        <strong className="holiday-row__name">{name}</strong>
        <span className="muted fs-12">{meta}</span>
      </span>
    </Link>
  );
}
