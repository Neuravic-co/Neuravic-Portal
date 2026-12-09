import Link from "next/link";
import { AccountMenu } from "@/components/layout/account-menu";
import { MainNav } from "@/components/layout/main-nav";
import { SiteFooter } from "@/components/layout/site-footer";
import { BrandMark } from "@/components/ui/brand-mark";
import { requireUser } from "@/lib/auth/session";
import { initials } from "@/lib/format";
import { getI18n, getPreferences } from "@/lib/i18n/server";

/** The frame around every signed-in page: header with navigation and account menu, the page, and the footer. */
export default async function PortalLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const { t } = await getI18n();
  const { theme } = await getPreferences();
  return (
    <>
      <header className="site-header">
        <div className="site-header__inner">
          <Link href="/overview" className="wordmark" aria-label={`Neuravic: ${t.nav.overview}`}>
            <BrandMark size={30} />
            <span>NEURAVIC</span>
          </Link>
          <MainNav />
          <AccountMenu name={user.full_name} email={user.email} initials={initials(user.full_name)} theme={theme} />
        </div>
      </header>
      <main className="page">{children}</main>
      <SiteFooter />
    </>
  );
}
