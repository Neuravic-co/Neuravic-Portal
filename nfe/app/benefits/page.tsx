import type { Metadata } from "next";
import { Icon, ICONS } from "@nfe/components/ui/icon";
import { LogoTile } from "@nfe/components/ui/logo-tile";
import { Segmented } from "@nfe/components/ui/segmented";
import { getI18n } from "@nbe/i18n/server";
import { BENEFIT_CATEGORIES, listBenefits, type BenefitCategory } from "@nbe/services/benefits";

export const metadata: Metadata = { title: "Benefits" };

/** "All" shows this many partners; picking a category shows all of them. */
const ALL_LIMIT = 20;

export default async function BenefitsPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category: requested } = await searchParams;
  const { t, local, num } = await getI18n();
  const category = BENEFIT_CATEGORIES.includes(requested as BenefitCategory) ? (requested as BenefitCategory) : null;

  const benefits = await listBenefits();
  const matching = category ? benefits.filter((benefit) => benefit.category === category) : benefits;
  const shown = category ? matching : matching.slice(0, ALL_LIMIT);
  const best = Math.max(0, ...benefits.map((benefit) => parseInt(benefit.deal_en, 10) || 0));
  const about = category ? t.bAbout[category] : null;

  return (
    <div className="col gap-28">
      <div className="band band--stacked">
        <div className="col band__title">
          <h1 className="h1">{t.benefitsTitle}</h1>
          <p className="muted">{t.benefitsSub}</p>
        </div>
        <div className="grid grid--4 gap-12 stats">
          <div className="stat">
            <div className="k">{t.bPartnersK}</div>
            <div className="v c-ink">{num(benefits.length)}</div>
          </div>
          <div className="stat">
            <div className="k">{t.bBestK}</div>
            <div className="v c-blue">{t.upTo(`${num(best)}%`)}</div>
          </div>
          <div className="stat">
            <div className="k">{t.bCatsK}</div>
            <div className="v c-ink">{num(BENEFIT_CATEGORIES.length)}</div>
          </div>
          <div className="stat">
            <div className="k">{t.bCitiesK}</div>
            <div className="v c-ink">{t.bCitiesV}</div>
          </div>
        </div>
      </div>

      <div className="center">
        <Segmented
          small
          rounded
          label={t.benefitsTitle}
          items={t.benefitCats.map(([id, label]) => ({
            href: id === "all" ? "/benefits" : `/benefits?category=${id}`,
            label,
            count: num(id === "all" ? benefits.length : benefits.filter((benefit) => benefit.category === id).length),
            current: (category ?? "all") === id,
          }))}
        />
      </div>

      {shown.length > 0 ? (
        <div className="grid tool-grid">
          {shown.map((benefit) => (
            <div key={benefit.id} className="tool gap-12">
              <div className="tool__head">
                <LogoTile name={benefit.partner} iconSize={26} />
                <span className="grow">
                  <span className="nm">{benefit.partner}</span>
                  <span className="ct">{t.bcatName[benefit.category]}</span>
                </span>
                <span className="deal deal--lg">{local(benefit, "deal")}</span>
              </div>
              <p className="muted fs-13 benefit__text">{local(benefit, "text")}</p>
              <div className="ft benefit__foot">
                <span className="chip-row gap-6">
                  <Icon d={ICONS.mapPin} size={14} />
                  {t.cityName[benefit.city]}
                </span>
                <span className="benefit__how" title={local(benefit, "how")}>
                  {t.redeem}
                </span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="empty">{t.noBenefits}</p>
      )}
      {!category && matching.length > ALL_LIMIT ? <p className="muted fs-13" style={{ textAlign: "center" }}>{t.bTrimNote(num(matching.length))}</p> : null}

      {about ? (
        <div className="row-wrap row-wrap--stretch">
          <section className="tcard tcard--spacious gap-10" style={{ flex: "1 1 360px" }}>
            <span className="eyebrow">{t.bAboutT}</span>
            <strong className="about-title">{about[0]}</strong>
            <p className="muted fs-14" style={{ lineHeight: 1.6 }}>
              {about[1]}
            </p>
          </section>
          <section className="tcard tcard--spacious gap-12" style={{ flex: "1.4 1 440px" }}>
            <span className="eyebrow">{t.bTipsT}</span>
            {about[2].map((tip, i) => (
              <div key={tip} className="tip">
                <span className="tip__n">{num(i + 1)}</span>
                <span>{tip}</span>
              </div>
            ))}
          </section>
        </div>
      ) : null}

      <section className="tcard tcard--spacious gap-16">
        <h2 className="h2">{t.howRedeemT}</h2>
        <div className="grid grid--3 gap-16 redeem">
          {t.redeemSteps.map(([title, text], i) => (
            <div key={title} className="tip">
              <span className="tip__n tip__n--lg">{num(i + 1)}</span>
              <div className="col gap-2">
                <strong style={{ fontSize: 15 }}>{title}</strong>
                <span className="muted fs-13" style={{ lineHeight: 1.45 }}>
                  {text}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
      <p className="muted fs-12" style={{ textAlign: "center" }}>
        {t.benefitsNote}
      </p>
    </div>
  );
}
