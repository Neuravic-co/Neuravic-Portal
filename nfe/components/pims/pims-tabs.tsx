"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useI18n } from "@nfe/i18n/provider";

export function PimsTabs() {
  const { t } = useI18n();
  const pathname = usePathname();
  const tabs = [
    ["/pims", t.ptProfile],
    ["/pims/contract", t.ptContract],
    ["/pims/equipment", t.ptTools],
    ["/pims/civil-status", t.ptCivil],
    ["/pims/insurance", t.ptHealth],
  ];
  return (
    <nav className="chip-row center" aria-label={t.pimsTitle}>
      {tabs.map(([href, label]) => (
        <Link key={href} href={href} className="chip" aria-current={pathname === href ? "page" : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  );
}
