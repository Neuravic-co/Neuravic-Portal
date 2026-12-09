import type { Metadata } from "next";
import Link from "next/link";
import { SupportHeader } from "@nfe/components/support/support-header";
import { Icon, ICONS } from "@nfe/components/ui/icon";
import { LogoTile } from "@nfe/components/ui/logo-tile";
import { getI18n } from "@nbe/i18n/server";

export const metadata: Metadata = { title: "Mobile and devices" };

const SETUP_ICONS = [ICONS.mail, ICONS.wifi, ICONS.shieldPlain, ICONS.tiles];

export default async function MobilePage() {
  const { t, num } = await getI18n();
  return (
    <div className="col gap-28">
      <SupportHeader current="mobile" />

      <section className="col gap-14">
        <div className="section-head">
          <h2 className="h2">{t.sup2.setupT}</h2>
        </div>
        <div className="grid grid--4 gap-14 help-grid">
          {t.sup2.setup.map(([title, steps], i) => (
            <div key={title} className="tool tool--help">
              <div className="tool__head">
                <span className="icon-tile icon-tile--md">
                  <Icon d={SETUP_ICONS[i]} />
                </span>
                <strong style={{ fontSize: 15 }}>{title}</strong>
              </div>
              {steps.map((step, n) => (
                <div key={step} className="mini-step">
                  <span>{num(n + 1)}</span>
                  <span>{step}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </section>

      <div className="row-wrap row-wrap--stretch">
        <section className="tcard tcard--spacious gap-14 lost" style={{ flex: "1 1 380px" }}>
          <span className="eyebrow lost__eyebrow">{t.sup2.lostT}</span>
          <strong className="lost__title">{t.sup2.lostH}</strong>
          {t.sup2.lost.map((step, n) => (
            <div key={step} className="lost__step">
              <span>{num(n + 1)}</span>
              <span>{step}</span>
            </div>
          ))}
          <div style={{ marginTop: "auto" }}>
            <Link href="/support/issues#ticket" className="btn btn--alarm">
              {t.sup2.lostBtn}
            </Link>
          </div>
        </section>
        <section className="tcard tcard--spacious gap-6" style={{ flex: "1 1 380px" }}>
          <span className="eyebrow" style={{ marginBottom: 6 }}>
            {t.sup2.rulesT}
          </span>
          {t.sup2.rules.map(([label, value]) => (
            <div key={label} className="kv kv--airy">
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          ))}
        </section>
      </div>

      <section className="col gap-14">
        <div className="section-head">
          <h2 className="h2">{t.sup2.appsT}</h2>
        </div>
        <div className="grid grid--3 gap-14 fix-grid">
          {t.sup2.apps.map(([name, text, platforms, url]) => (
            <a key={name} className="tool tool--compact" href={url} target="_blank" rel="noopener noreferrer">
              <div className="tool__head">
                <LogoTile name={name} iconSize={24} />
                <span className="grow">
                  <span className="nm">{name}</span>
                  <span className="ct">{platforms}</span>
                </span>
                <span className="tool__arrow flip" aria-hidden="true">
                  ↗
                </span>
              </div>
              <p className="muted fs-12" style={{ lineHeight: 1.45 }}>
                {text}
              </p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
