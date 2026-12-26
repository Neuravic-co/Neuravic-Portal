import type { Metadata } from "next";
import Link from "next/link";
import { BrandMark } from "@nfe/components/ui/brand-mark";
import { getI18n } from "@nbe/i18n/server";

export const metadata: Metadata = { title: "Page not found" };

/** Shown for an address that does not exist, or when a page calls notFound(). Anyone not allowed in gets this too. */
export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <main className="problem">
      <div className="tcard problem__card">
        <BrandMark size={44} className="problem__mark" />
        <p className="problem__code">{t.problem.notFoundCode}</p>
        <h1 className="problem__title">{t.problem.notFoundTitle}</h1>
        <p className="problem__text">{t.problem.notFoundText}</p>
        <div className="problem__actions">
          <Link href="/overview" className="btn">
            {t.problem.goHome}
          </Link>
        </div>
      </div>
    </main>
  );
}
