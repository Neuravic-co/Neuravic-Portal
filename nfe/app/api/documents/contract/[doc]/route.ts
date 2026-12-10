import { currentUser } from "@nbe/auth/session";
import { isContractDocument } from "@nbe/data/contract-documents";
import { escapeHtml as escape, shortDate } from "@nbe/utils/format";
import { getI18n } from "@nbe/i18n/server";
import { getContract } from "@nbe/services/contract";


/**
 * A printable copy of one contract document for the signed-in person. `?download=1` saves it as a file instead of
 * opening it. Only the person's own contract is ever read.
 */
export async function GET(request: Request, { params }: { params: Promise<{ doc: string }> }) {
  const user = await currentUser();
  if (!user) return new Response("Sign in first.", { status: 401 });
  const { doc } = await params;
  const contract = await getContract(user.id);
  if (!isContractDocument(doc) || !contract) return new Response("Not found.", { status: 404 });

  const { t, locale, dir, lang } = await getI18n();
  const titles = { offer: t.docOffer, contract: t.docContract, nda: t.docNda, job: t.docJd };
  const rows: [string, string][] = [
    [t.ctContractId, contract.contract_ref],
    [t.ctEmpId, user.employee_id],
    [t.ctPosition, contract.position || user.job_title],
    [t.ctReports, contract.reports_to],
    [t.ctType, t.ctFull],
    [t.ctSchedule, t.ctHours],
    [t.startDate, shortDate(user.start_date || user.created_at, locale)],
    [t.ctSalaryL, contract.monthly_salary],
    [t.ctSignedBy, shortDate(contract.signed_on, locale)],
  ];
  const html = `<!doctype html><html lang="${lang}" dir="${dir}"><head><meta charset="utf-8"><title>${escape(titles[doc])}</title>
<style>body{font:15px/1.5 system-ui,sans-serif;max-width:720px;margin:48px auto;padding:0 24px;color:#0b0f1f}h1{font-size:26px;margin:0 0 4px}
p{color:#5a5f6e}table{width:100%;border-collapse:collapse;margin-top:24px}td{padding:10px 0;border-bottom:1px solid #e2e8fa}td:last-child{text-align:end;font-weight:600}</style>
</head><body><strong>NEURAVIC</strong><h1>${escape(titles[doc])}</h1><p>${escape(t.ctParties)} ${escape(user.full_name)}</p>
<table>${rows.map(([k, v]) => `<tr><td>${escape(k)}</td><td>${escape(v || "—")}</td></tr>`).join("")}</table>
<p>${escape(t.ctNote)}</p></body></html>`;

  const download = new URL(request.url).searchParams.has("download");
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      ...(download ? { "Content-Disposition": `attachment; filename="${contract.contract_ref || "contract"}-${doc}.html"` } : {}),
    },
  });
}
