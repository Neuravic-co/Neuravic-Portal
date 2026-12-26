import type { Metadata } from "next";
import Link from "next/link";
import { removeBeneficiaryRecord } from "@nbe/actions/pims";
import { BeneficiaryForm } from "@nfe/components/pims/beneficiary-form";
import { CardTitle, Row } from "@nfe/components/pims/fact";
import { isAdmin } from "@nbe/auth/roles";
import { requireUser } from "@nbe/auth/session";
import { initials, shortDate } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { familyOf } from "@nbe/services/family";
import { getPolicies, listBeneficiaries } from "@nbe/services/insurance";
import { asMarital } from "@nbe/services/profile";

export const metadata: Metadata = { title: "Health & life insurance" };

/** What the medical plan pays, the same for everyone on the Enhanced Plus plan. */
const COVERAGE = { inpatient: "100%", outpatient: "80%", dental: "AED 3,000", optical: "AED 1,000", maternity: "AED 15,000", annual: "AED 250,000" };

export default async function InsurancePage() {
  const user = await requireUser();
  const canEdit = isAdmin(user.role);
  const { t, locale, num } = await getI18n();
  const date = (iso: string) => shortDate(iso, locale);
  const marital = asMarital(user.marital_status);
  const { members } = await familyOf(user, marital);
  const { medical, life } = await getPolicies(user.id);
  const beneficiaries = await listBeneficiaries(user.id);
  const shareSum = beneficiaries.reduce((sum, item) => sum + item.share, 0);
  const relation = { self: t.relSelf, spouse: t.spouseL, child: t.childL };

  return (
    <div className="col gap-20">
      {medical ? (
        <>
          <div className="row-wrap row-wrap--stretch">
            <div className="med-card navy-panel">
              <div className="section-head section-head--split" style={{ alignItems: "center" }}>
                <span className="eyebrow" style={{ color: "var(--periwinkle)" }}>
                  {t.medicalL}
                </span>
                <span className="pill tone-ok">{t.ctActive}</span>
              </div>
              <strong style={{ fontSize: 22 }}>{user.full_name}</strong>
              <span className="med-card__number">{medical.card_number}</span>
              <div className="med-card__foot">
                <span>{medical.provider}</span>
                <span>
                  {t.validL} {date(medical.valid_to)}
                </span>
              </div>
            </div>
            <div className="col gap-10" style={{ flex: "1 1 260px", justifyContent: "center" }}>
              <a className="btn" href="/api/documents/medical-card" download>
                {t.dlCardBtn}
              </a>
              <Link className="btn-2" href="/support/issues">
                {t.claimBtn}
              </Link>
              <a className="btn-2" href="https://www.damanhealth.ae/" target="_blank" rel="noreferrer">
                {t.findClinic}
              </a>
            </div>
          </div>

          <div className="row-wrap row-wrap--start">
            <section className="tcard tcard--roomy gap-10" style={{ flex: "1 1 340px" }}>
              <span className="eyebrow" style={{ marginBottom: 4 }}>
                {t.medicalCardT}
              </span>
              <Row label={t.providerL} value={medical.provider} />
              <Row label={t.planL} value={medical.plan} />
              <Row label={t.policyL} value={medical.policy_number} />
              <Row label={t.cardL} value={medical.card_number} />
              <Row label={t.networkL} value={medical.network} />
              <Row label={t.validL} value={`${date(medical.valid_from)} – ${date(medical.valid_to)}`} />
            </section>
            <section className="tcard tcard--roomy gap-10" style={{ flex: "1 1 340px" }}>
              <span className="eyebrow" style={{ marginBottom: 4 }}>
                {t.coverageT}
              </span>
              <Row label={t.covIn} value={COVERAGE.inpatient} />
              <Row label={t.covOut} value={COVERAGE.outpatient} />
              <Row label={t.covDental} value={COVERAGE.dental} />
              <Row label={t.covOptical} value={COVERAGE.optical} />
              <Row label={t.covMaternity} value={marital === "married" ? COVERAGE.maternity : t.notApplicable} />
              <Row label={t.covAnnual} value={COVERAGE.annual} />
            </section>
            <section className="tcard tcard--roomy gap-10" style={{ flex: "1 1 300px" }}>
              <span className="eyebrow" style={{ marginBottom: 4 }}>
                {t.membersT} · {num(members.length)}
              </span>
              {members.map((member) => (
                <div key={`${member.relation}-${member.name}`} className="line-item">
                  <span className="avatar">{member.relation === "self" ? initials(member.name) : member.relation === "spouse" ? "SP" : "CH"}</span>
                  <span className="grow">
                    <strong className="fs-14" style={{ display: "block" }}>
                      {member.name}
                    </strong>
                    <span className="muted fs-12">{relation[member.relation]}</span>
                  </span>
                  <span className="pill tone-ok">{t.ctActive}</span>
                </div>
              ))}
            </section>
          </div>
        </>
      ) : (
        <p className="empty">{t.emptyForNow}</p>
      )}

      <div id="life" className="row-wrap row-wrap--start">
        <div className="col gap-20" style={{ flex: "1 1 360px" }}>
          {life ? (
            <section className="tcard tcard--roomy gap-10">
              <span className="eyebrow" style={{ marginBottom: 4 }}>
                {t.lifeCoverT}
              </span>
              <div className="chip-row gap-10" style={{ marginBottom: 4 }}>
                <strong className="life-amount">{life.cover}</strong>
                <span className="pill tone-ok" style={{ marginInlineStart: "auto" }}>
                  {t.ctActive}
                </span>
              </div>
              <Row label={t.providerL} value={life.provider} />
              <Row label={t.policyL} value={life.policy_number} />
              <Row label={t.coverL} value={life.cover} />
              <Row label={t.coverBasis} value={t.coverBasisV} />
              <Row label={t.validL} value={`${date(life.valid_from)} – ${date(life.valid_to)}`} />
              <Row label={t.premiumL} value={t.premiumV} />
            </section>
          ) : null}
          <section className="tcard tcard--roomy gap-10">
            <CardTitle>{t.whatCoveredT}</CardTitle>
            {[t.lcDeath, t.lcDisab, t.lcIllness].map((item) => (
              <div key={item} className="line-item fs-14">
                <span className="tick">✓</span>
                {item}
              </div>
            ))}
          </section>
        </div>

        <div className="col gap-20" style={{ flex: "999 1 520px" }}>
          <section className="tcard tcard--roomy gap-10">
            <CardTitle>{t.beneficiariesT}</CardTitle>
            {beneficiaries.map((item) => (
              <form key={item.id} action={removeBeneficiaryRecord} className="line-item">
                <input type="hidden" name="id" value={item.id} />
                <span className="line-item__text">
                  <strong>{item.name}</strong>
                  <span className="muted fs-13">{item.relation}</span>
                </span>
                <span className="share">{num(item.share)}%</span>
                {canEdit ? (
                  <button type="submit" className="btn-2 btn--row">
                    {t.removeL}
                  </button>
                ) : null}
              </form>
            ))}
            {beneficiaries.length === 0 ? (
              <p className="empty">{t.emptyForNow}</p>
            ) : (
              <>
                <div className="section-head section-head--split fs-14" style={{ paddingTop: 4 }}>
                  <span className="muted">{t.shareL}</span>
                  <strong>{num(shareSum)}%</strong>
                </div>
                {shareSum !== 100 ? <p className="notice notice--warn notice--sm">{t.shareBad(num(shareSum))}</p> : null}
              </>
            )}
          </section>
          <section className="tcard tcard--roomy gap-10">
            <CardTitle>{t.addBenefT}</CardTitle>
            {canEdit ? <BeneficiaryForm /> : <p className="notice notice--warn notice--sm">{t.adminsEditRecords}</p>}
          </section>
        </div>
      </div>
    </div>
  );
}
