"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@nfe/i18n/provider";

/** The main sections, in the order the header shows them. */
export const SECTIONS = ["overview", "pims", "tools", "benefits", "support", "calendar", "teams"] as const;

export function MainNav() {
  const { t } = useI18n();
  const pathname = usePathname();
  return (
    <nav className="main-nav" aria-label="Main">
      {SECTIONS.map((id) => {
        const href = `/${id}`;
        const current = pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link key={id} href={href} aria-current={current ? "page" : undefined}>
            {t.nav[id]}
          </Link>
        );
      })}
    </nav>
  );
}
