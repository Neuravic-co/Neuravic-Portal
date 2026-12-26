import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader } from "@nfe/components/admin/admin-header";
import { requireAdmin } from "@nbe/auth/session";
import { getI18n } from "@nbe/i18n/server";
import { shortDate } from "@nbe/utils/format";
import { AUDIT_ACTIONS } from "@nbe/services/audit";
import { listAudit } from "@nbe/services/admin";

export const metadata: Metadata = { title: "Admin · Audit log" };

export default async function AdminAuditPage({ searchParams }: { searchParams: Promise<{ action?: string; q?: string; page?: string }> }) {
  await requireAdmin();
  const { t, locale, num } = await getI18n();
  const params = await searchParams;
  const action = AUDIT_ACTIONS.find((known) => known === params.action) ?? "";
  const query = params.q?.slice(0, 80) ?? "";
  const { rows, total, page, pages } = await listAudit({ action, query, page: Number(params.page) });
  const labels: Record<string, string> = t.admin.actions;

  const link = (target: number) => {
    const search = new URLSearchParams();
    if (action) search.set("action", action);
    if (query) search.set("q", query);
    if (target > 1) search.set("page", String(target));
    const text = search.toString();
    return `/admin/audit${text ? `?${text}` : ""}`;
  };

  return (
    <div className="col gap-28">
      <AdminHeader current="audit" />

      <form action="/admin/audit" className="row-wrap gap-12 admin-filter" role="search">
        <label className="lbl grow">
          <span className="muted fs-13">{t.admin.searchL}</span>
          <input type="search" name="q" className="fld fld--pill" placeholder={t.admin.auditSearchPh} defaultValue={query} />
        </label>
        <label className="lbl">
          <span className="muted fs-13">{t.admin.actionL}</span>
          <select name="action" className="fld" defaultValue={action}>
            <option value="">{t.admin.allActions}</option>
            {AUDIT_ACTIONS.map((known) => (
              <option key={known} value={known}>
                {labels[known]}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="btn-2">
          {t.admin.applyL}
        </button>
      </form>

      <div className="section-head">
        <h2 className="h2">{t.admin.auditTitle}</h2>
        <span className="muted fs-14">{t.admin.eventsN(num(total))}</span>
      </div>
      <p className="muted fs-14">{t.admin.auditSub}</p>

      {rows.length > 0 ? (
        <div className="tcard people-table admin-table">
          <div className="tbl">
            <div>
              <div className="trow g-audit thead">
                <span>{t.admin.colWhen}</span>
                <span>{t.admin.colWho}</span>
                <span>{t.admin.colWhat}</span>
                <span>{t.admin.colDetail}</span>
              </div>
              {rows.map((row) => (
                <div key={row.id} className="trow g-audit" data-action={row.action}>
                  <span className="muted">
                    {shortDate(row.at, locale)} · {row.at.slice(11, 16)}
                  </span>
                  <span className="ellipsis">{row.actor_email || t.admin.system}</span>
                  <span>{labels[row.action] ?? row.action}</span>
                  <span className="muted ellipsis">{row.detail || "—"}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="empty">{t.admin.noEvents}</p>
      )}

      {pages > 1 ? (
        <nav className="row-wrap gap-12 admin-pager" aria-label={t.admin.auditTitle}>
          {page > 1 ? (
            <Link href={link(page - 1)} className="btn-2 btn--xs">
              {t.admin.prev}
            </Link>
          ) : null}
          <span className="muted fs-14">{t.admin.pageOf(num(page), num(pages))}</span>
          {page < pages ? (
            <Link href={link(page + 1)} className="btn-2 btn--xs">
              {t.admin.next}
            </Link>
          ) : null}
        </nav>
      ) : null}
    </div>
  );
}
