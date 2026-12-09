import { BrandMark } from "@nfe/components/ui/brand-mark";
import { getI18n } from "@nbe/i18n/server";

export const CONTACT_EMAIL = "neuravic2026@gmail.com";

export async function SiteFooter() {
  const { t } = await getI18n();
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <span className="site-footer__brand">
          <BrandMark size={22} style={{ fill: "#FFFFFF" }} />
          <span>{t.footRights}</span>
        </span>
        <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </div>
    </footer>
  );
}
