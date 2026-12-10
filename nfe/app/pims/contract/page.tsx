import type { Metadata } from "next";
import { CardTitle, Row } from "@nfe/components/pims/fact";
import { BrandMark } from "@nfe/components/ui/brand-mark";
import { Icon, ICONS } from "@nfe/components/ui/icon";
import { requireUser } from "@nbe/auth/session";
import { CONTRACT_DOCUMENTS, type ContractDocument } from "@nbe/data/contract-documents";
import { shortDate } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { getContract } from "@nbe/services/contract";
import { LEAVE_ALLOWANCE, LEAVE_TYPES } from "@nbe/rules/leave-rules";
import { placementOf } from "@nbe/services/profile";

export const metadata: Metadata = { title: "Contract details" };

const CONTACTS = { people: "people@neuravic.com", it: "it@neuravic.com" };

/** Contract documents are files from a route handler, so they are plain links rather than client navigation. */
const fileUrl = (doc: ContractDocument, download = false) => `/api/documents/contract/${doc}${download ? "?download=1" : ""}`;

export default async function ContractPage() {
  const user = await requireUser();
  const { t, locale, num } = await getI18n();
  const contract = await getContract(user.id);
  if (!contract) return <p className="empty">{t.ctNote}</p>;

  const date = (iso: string) => shortDate(iso, locale);
  const { team, entity } = await placementOf(user.id);
  const start = date(user.start_date || user.created_at);
  const office = t.offices[user.office as keyof typeof t.offices] ?? user.office;

  const ids = [
    [t.ctContractId, contract.contract_ref],
    [t.ctJobId, contract.job_ref],
    [t.ctOfferId, contract.offer_ref],
    [t.ctEmpId, user.employee_id],
  ];
  const terms = [
    [t.ctPosition, contract.position || user.job_title],
    [t.department, user.department],
    [t.team, team],
    [t.ctReports, contract.reports_to],
    [t.office, office],
    [t.ctType, t.ctFull],
    [t.ctSchedule, t.ctHours],
    [t.startDate, start],
    [t.ctProbL, t.ctProb],
    [t.ctNoticeL, t.ctNotice],
    [t.ctGrade, contract.grade],
    [t.ctPayday, t.ctPaydayV],
    [t.ctRenewal, date(contract.review_on)],
    [t.ctBenefitsL, t.ctBenefits],
  ];
  const pay = [
    [t.ctSalaryL, contract.monthly_salary],
    [t.ctYearlyL, contract.yearly_salary],
    [t.ctHousing, contract.housing_allowance],
    [t.ctTransport, contract.transport_allowance],
    [t.ctBonus, t.ctBonusV],
    [t.ctGratuity, t.ctGratuityV],
  ];
  const leave = [
    ...LEAVE_TYPES.filter((type) => LEAVE_ALLOWANCE[type] > 0).map((type) => [t.leaveName[type], `${num(LEAVE_ALLOWANCE[type])} ${t.daysWord}`]),
    [t.ctPublic, t.ctPublicV],
    [t.leaveName.wfh, t.ctWfhV],
  ];
  const contacts = [
    [t.ctManager, contract.reports_to],
    [t.ctPeople, CONTACTS.people],
    [t.ctIt, CONTACTS.it],
    [t.workEmail, user.email],
    [t.ctPolicy, t.ctPolicyV],
  ];
  const docTitle = { offer: t.docOffer, contract: t.docContract, nda: t.docNda, job: t.docJd };
  const docDate = { offer: contract.offer_sent_on, contract: contract.signed_on, nda: contract.signed_on, job: contract.job_posted_on };
  const steps = [
    [t.stPosted, contract.job_posted_on, contract.job_ref],
    [t.stApplied, contract.applied_on, ""],
    [t.stInterview, contract.interviewed_on, ""],
    [t.stOffer, contract.offer_sent_on, contract.offer_ref],
    [t.stAccepted, contract.offer_accepted_on, ""],
    [t.stSigned, contract.signed_on, contract.contract_ref],
    [t.stStarted, user.start_date || user.created_at, user.employee_id],
  ];

  return (
    <div className="col gap-20">
      <div className="row-wrap row-wrap--stretch gap-12">
        <div className="contract-status">
          <span className="fs-12">{t.ctTitle}</span>
          <strong>● {t.ctActive}</strong>
        </div>
        {ids.map(([label, value]) => (
          <div key={label} className="contract-id">
            <div className="muted fs-12">{label}</div>
            <strong>{value || "—"}</strong>
          </div>
        ))}
      </div>

      <div className="row-wrap row-wrap--stretch">
        <aside className="col gap-16 contract-aside">
          <section className="tcard gap-14" style={{ flex: 1 }}>
            <CardTitle>{t.ctPreview}</CardTitle>
            <div className="paper" aria-hidden="true">
              <div className="paper__head">
                <span className="paper__brand">
                  <BrandMark size={14} style={{ fill: "#365BFF" }} />
                  <span>NEURAVIC</span>
                </span>
                <span className="paper__muted">{contract.contract_ref}</span>
              </div>
              <strong className="paper__title">{t.ctTitle}</strong>
              <span className="paper__muted">
                {t.ctParties} {user.full_name} · {entity}
              </span>
              <div className="paper__lines">
                {[100, 92, 96, 70].map((width) => (
                  <span key={width} style={{ width: `${width}%` }} />
                ))}
              </div>
              <div className="paper__grid">
                <span className="paper__muted">{t.ctPosition}</span>
                <strong>{contract.position || user.job_title}</strong>
                <span className="paper__muted">{t.startDate}</span>
                <strong>{start}</strong>
                <span className="paper__muted">{t.ctType}</span>
                <strong>{t.ctFull}</strong>
              </div>
              <div className="paper__lines">
                {[100, 88, 94].map((width) => (
                  <span key={width} style={{ width: `${width}%` }} />
                ))}
              </div>
              <span className="paper__signed">✓ {t.ctSignedBy}</span>
              <div className="paper__signatures">
                <div>Neura</div>
                <div>{user.full_name}</div>
              </div>
            </div>
            <div className="grid grid--2 gap-10" style={{ marginTop: "auto" }}>
              <a className="btn-2" href={fileUrl("contract")} target="_blank" rel="noreferrer">
                {t.ctView}
              </a>
              <a className="btn" href={fileUrl("contract", true)}>
                {t.ctDownload}
              </a>
            </div>
          </section>
        </aside>

        <div className="col gap-20" style={{ flex: "999 1 560px" }}>
          <section className="tcard gap-14">
            <CardTitle>{t.ctOfferT}</CardTitle>
            <div className="kv-grid kv-grid--wide">
              {terms.map(([label, value]) => (
                <Row key={label} label={label} value={value} roomy />
              ))}
            </div>
          </section>
          <section className="tcard gap-10">
            <CardTitle>{t.ctDocsT}</CardTitle>
            <div className="grid grid--2 gap-10 docs">
              {CONTRACT_DOCUMENTS.map((doc) => (
                <div key={doc} className="doc">
                  <span className="doc__type">DOC</span>
                  <span className="grow">
                    <strong className="fs-14" style={{ display: "block" }}>
                      {docTitle[doc]}
                    </strong>
                    <span className="muted fs-12">
                      {date(docDate[doc])}
                    </span>
                  </span>
                  <a className="doc__download" href={fileUrl(doc, true)} aria-label={`${t.ctDownload}: ${docTitle[doc]}`}>
                    <Icon d={ICONS.download} />
                  </a>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <div className="row-wrap row-wrap--stretch">
        {[
          { title: t.ctCompT, rows: pay },
          { title: t.ctLeaveT, rows: leave },
          { title: t.ctContactsT, rows: contacts },
        ].map(({ title, rows }) => (
          <section key={title} className="tcard gap-6" style={{ flex: "1 1 300px" }}>
            <span className="eyebrow" style={{ marginBottom: 6 }}>
              {title}
            </span>
            {rows.map(([label, value]) => (
              <Row key={label} label={label} value={value} />
            ))}
          </section>
        ))}
      </div>

      <section className="tcard gap-16">
        <CardTitle>{t.ctTimelineT}</CardTitle>
        <ol className="timeline">
          {steps.map(([label, when, ref], i) => (
            <li key={label} className="col gap-6">
              <div className="timeline__mark">
                <span>{num(i + 1)}</span>
                <span className="timeline__line" />
              </div>
              <strong className="fs-13">{label}</strong>
              <span className="muted fs-12">{date(when)}</span>
              {ref ? <span className="timeline__ref">{ref}</span> : null}
            </li>
          ))}
        </ol>
      </section>
      <p className="muted fs-13">{t.ctNote}</p>
    </div>
  );
}
