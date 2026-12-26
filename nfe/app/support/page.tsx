import type { Metadata } from "next";
import Link from "next/link";
import { FixCard } from "@nfe/components/support/fix-card";
import { SupportHeader } from "@nfe/components/support/support-header";
import { TicketList } from "@nfe/components/support/ticket-list";
import { FAQ_ICONS, Icon, ICONS } from "@nfe/components/ui/icon";
import { getI18n } from "@nbe/i18n/server";

export const metadata: Metadata = { title: "IT & support" };

const HELP = [
  { icon: ICONS.wrench, href: "/support/issues" },
  { icon: ICONS.tiles, href: "/support/toolkit" },
  { icon: ICONS.mobile, href: "/support/mobile" },
  { icon: ICONS.mail, href: "/support/issues#ticket" },
];

export default async function SupportPage() {
  const { t, lang } = await getI18n();
  return (
    <div className="col gap-28">
      <SupportHeader current="main" />

      <section className="col gap-14">
        <div className="section-head">
          <h2 className="h2">{t.sup2.helpT}</h2>
        </div>
        <div className="grid grid--4 gap-14 help-grid">
          {t.sup2.helpCards.map(([title, text, cta], i) => (
            <div key={title} className="tool tool--help">
              <span className="icon-tile">
                <Icon d={HELP[i].icon} size={22} />
              </span>
              <strong style={{ fontSize: 16 }}>{title}</strong>
              <p className="muted fs-13" style={{ lineHeight: 1.55, flex: 1 }}>
                {text}
              </p>
              <Link href={HELP[i].href} className="btn-2" style={{ alignSelf: "flex-start" }}>
                {cta} <span className="flip">→</span>
              </Link>
            </div>
          ))}
        </div>
      </section>

      <div className="row-wrap row-wrap--stretch">
        <section className="tcard tcard--spacious gap-6" style={{ flex: "1.4 1 460px" }}>
          <div className="section-head section-head--split" style={{ alignItems: "center", marginBottom: 6 }}>
            <span className="eyebrow">{t.sup2.statusT}</span>
            <span className="fs-13 c-green" style={{ fontWeight: 600 }}>
              {t.allSystemsOk}
            </span>
          </div>
          {t.sup2.services.map(([nameEn, nameAr, state]) => (
            <div key={nameEn} className="line-item line-item--airy fs-14">
              <span className="dot" style={{ background: state === "ok" ? "#22C55E" : "#F59E0B" }} />
              <span className="grow">{lang === "ar" ? nameAr : nameEn}</span>
              <span className={`pill ${state === "ok" ? "tone-ok" : "tone-amber"}`}>{state === "ok" ? t.sup2.ok : t.sup2.maint}</span>
            </div>
          ))}
        </section>
        <aside className="col gap-20" style={{ flex: "1 1 320px" }}>
          <section className="tcard tcard--roomy gap-12">
            <span className="eyebrow">{t.contactItT}</span>
            {t.itContacts.map((contact) => (
              <div key={contact.k} className="kv">
                <span>{contact.k}</span>
                <strong>{contact.v}</strong>
              </div>
            ))}
          </section>
          <TicketList />
        </aside>
      </div>

      <section className="col gap-14">
        <div className="section-head">
          <h2 className="h2">{t.sup2.popularT}</h2>
        </div>
        <div className="grid grid--3 gap-14 fix-grid">
          {t.faq.slice(0, 3).map(([question, answer], i) => (
            <FixCard key={question} icon={FAQ_ICONS[i]} question={question} answer={answer} />
          ))}
        </div>
        <div>
          <Link href="/support/issues" className="btn-2">
            {t.sup2.seeAll} <span className="flip">→</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
