import type { Metadata } from "next";
import { removeChildRecord } from "@nbe/actions/pims";
import { ChildForm } from "@nfe/components/pims/child-form";
import { DocumentUpload } from "@nfe/components/pims/document-upload";
import { CardTitle, Row } from "@nfe/components/pims/fact";
import { MaritalSelect } from "@nfe/components/pims/marital-select";
import { isAdmin } from "@nbe/auth/roles";
import { requireUser } from "@nbe/auth/session";
import { initials, shortDate } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { familyOf } from "@nbe/services/family";
import { asMarital } from "@nbe/services/profile";
import { listDocuments } from "@nbe/services/uploads";

export const metadata: Metadata = { title: "Civil status" };

export default async function CivilStatusPage() {
  const user = await requireUser();
  const canEdit = isAdmin(user.role);
  const { t, locale, num } = await getI18n();
  const date = (iso: string) => shortDate(iso, locale);
  const marital = asMarital(user.marital_status);
  const { spouse, children, members } = await familyOf(user, marital);
  const documents = await listDocuments(user.id);
  const lastUpload = (kind: "marriage" | "birth") => {
    const doc = documents.findLast((item) => item.kind === kind);
    return doc ? `${doc.file_name} · ${t.uploadedOn(date(doc.uploaded_at))}` : undefined;
  };
  const relation = { self: t.relSelf, spouse: t.spouseL, child: t.childL };

  return (
    <div className="col gap-20">
      <div className="row-wrap row-wrap--stretch gap-12">
        {canEdit ? (
          <MaritalSelect value={marital} />
        ) : (
          <div className="marital">
            <span className="marital__label">{t.maritalL}</span>
            <strong>{{ single: t.msSingle, engaged: t.msEngaged, married: t.msMarried }[marital]}</strong>
          </div>
        )}
        <div className="figure">
          <div className="muted fs-12">{t.childrenT}</div>
          <strong>{num(children.length)}</strong>
        </div>
        <div className="figure">
          <div className="muted fs-12">{t.dependentsL}</div>
          <strong>{num(members.length - 1)}</strong>
        </div>
        <div className="figure">
          <div className="muted fs-12">{t.coveredMedL}</div>
          <strong>{num(members.length)}</strong>
        </div>
      </div>

      <div className="row-wrap row-wrap--start">
        <div className="col gap-20" style={{ flex: "999 1 560px" }}>
          <section className="tcard tcard--roomy gap-10">
            <span className="eyebrow" style={{ marginBottom: 4 }}>
              {marital === "engaged" ? t.fianceL : t.spouseL}
            </span>
            {spouse ? (
              <>
                <div className="chip-row gap-12" style={{ marginBottom: 6 }}>
                  <span className="avatar">SP</span>
                  <strong style={{ fontSize: 17 }}>{spouse.name}</strong>
                </div>
                <Row label={t.dobL} value={date(spouse.dob)} />
                <Row label={t.nationalityL} value={spouse.nationality} />
                <Row label={marital === "engaged" ? t.engagedOnL : t.marriedOnL} value={date(spouse.since)} />
                <Row label={t.coveredMedL} value={marital === "married" ? t.yesL : t.noL} />
              </>
            ) : (
              <>
                <strong>{t.noSpouseT}</strong>
                <p className="muted lh">{t.noSpouseD}</p>
              </>
            )}
          </section>

          <section className="tcard tcard--roomy gap-10">
            <span className="eyebrow" style={{ marginBottom: 4 }}>
              {t.childrenT} · {num(children.length)}
            </span>
            {children.length === 0 ? <p className="muted">{t.noKidsT}</p> : null}
            {children.map((child) => (
              <form key={child.id} action={removeChildRecord} className="line-item">
                <input type="hidden" name="id" value={child.id} />
                <span className="avatar">CH</span>
                <span className="line-item__text">
                  <strong>{child.name}</strong>
                  <span className="muted fs-13">
                    {t.dobL}: {date(child.dob)}
                  </span>
                </span>
                {canEdit ? (
                  <button type="submit" className="btn-2 btn--row">
                    {t.removeL}
                  </button>
                ) : null}
              </form>
            ))}
            {canEdit ? <ChildForm /> : <p className="notice notice--warn notice--sm">{t.adminsEditRecords}</p>}
          </section>
        </div>

        <aside className="col gap-20" style={{ flex: "1 1 320px" }}>
          <section className="tcard tcard--roomy gap-10">
            <span className="eyebrow" style={{ marginBottom: 4 }}>
              {t.familyT}
            </span>
            {members.map((member) => (
              <div key={`${member.relation}-${member.name}`} className="line-item">
                <span className="avatar">{member.relation === "self" ? initials(member.name) : member.relation === "spouse" ? "SP" : "CH"}</span>
                <span>
                  <strong className="fs-14" style={{ display: "block" }}>
                    {member.name}
                  </strong>
                  <span className="muted fs-12">{relation[member.relation]}</span>
                </span>
              </div>
            ))}
          </section>
          <section className="tcard tcard--roomy gap-10">
            <CardTitle>{t.familyDocsT}</CardTitle>
            {canEdit ? (
              <>
                <DocumentUpload kind="marriage" label={t.docMarriage} uploaded={lastUpload("marriage")} />
                <DocumentUpload kind="birth" label={t.docBirth} uploaded={lastUpload("birth")} />
              </>
            ) : (
              [
                [t.docMarriage, lastUpload("marriage")],
                [t.docBirth, lastUpload("birth")],
              ].map(([label, uploaded]) => (
                <div key={label} className="line-item">
                  <span className="line-item__text">
                    <strong>{label}</strong>
                    <span className="muted fs-12">{uploaded ?? t.emptyForNow}</span>
                  </span>
                </div>
              ))
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
