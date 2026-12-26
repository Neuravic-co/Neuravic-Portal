import type { Metadata } from "next";
import { AdminHeader } from "@nfe/components/admin/admin-header";
import { requireAdmin } from "@nbe/auth/session";
import { endSessionsAction, forcePasswordResetAction, setAccountStatusAction } from "@nbe/actions/admin";
import { getI18n } from "@nbe/i18n/server";
import { initials, shortDate } from "@nbe/utils/format";
import { listAccounts, type AccountStatus } from "@nbe/services/admin";

export const metadata: Metadata = { title: "Admin · People" };

const NOTICES = ["blocked", "active", "signedOut", "reset", "noMail", "self", "missing"] as const;

export default async function AdminPeoplePage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; notice?: string; who?: string }> }) {
  const admin = await requireAdmin();
  const { t, locale } = await getI18n();
  const params = await searchParams;
  const query = params.q?.slice(0, 80) ?? "";
  const status: AccountStatus | "all" = params.status === "blocked" ? "blocked" : "all";
  const accounts = await listAccounts({ query, status });
  const notice = NOTICES.find((code) => code === params.notice);

  return (
    <div className="col gap-28">
      <AdminHeader current="people" message={notice ? t.admin.notice[notice](params.who?.slice(0, 120) ?? "") : undefined} />

      <form action="/admin/people" className="row-wrap gap-12 admin-filter" role="search">
        <label className="lbl grow">
          <span className="muted fs-13">{t.admin.searchL}</span>
          <input type="search" name="q" className="fld fld--pill" placeholder={t.admin.searchPh} defaultValue={query} />
        </label>
        <label className="lbl">
          <span className="muted fs-13">{t.admin.filterL}</span>
          <select name="status" className="fld" defaultValue={status}>
            <option value="all">{t.admin.filterAll}</option>
            <option value="blocked">{t.admin.filterBlocked}</option>
          </select>
        </label>
        <button type="submit" className="btn-2">
          {t.admin.applyL}
        </button>
      </form>

      {accounts.length > 0 ? (
        <div className="tcard people-table admin-table">
          <div className="tbl">
            <div>
              <div className="trow g-accounts thead">
                <span>{t.admin.colPerson}</span>
                <span>{t.admin.colTeam}</span>
                <span>{t.admin.colRole}</span>
                <span>{t.admin.colStatus}</span>
                <span>{t.admin.colSignIn}</span>
                <span>{t.admin.colActions}</span>
              </div>
              {accounts.map((account) => {
                const own = account.id === admin.id;
                const blocked = account.account_status === "blocked";
                return (
                  <div key={account.id} className="trow g-accounts" data-account={account.email}>
                    <span className="people-table__person">
                      <span className="avatar avatar--sm">{initials(account.full_name)}</span>
                      <span className="grow">
                        <strong className="ellipsis">
                          {account.full_name}
                          {own ? <span className="muted fs-13"> · {t.admin.you}</span> : null}
                        </strong>
                        <span className="muted fs-13">{account.email}</span>
                      </span>
                    </span>
                    <span>{account.team ?? <span className="muted">{t.admin.noTeam}</span>}</span>
                    <span>{t.admin.roleName[account.role as keyof typeof t.admin.roleName] ?? account.role}</span>
                    <span className="col gap-4">
                      <span className={`pill ${blocked ? "tone-bad" : "tone-ok"}`}>{t.admin.statusName[account.account_status]}</span>
                      {account.email_verified_at ? null : <span className="muted fs-12">{t.admin.unconfirmed}</span>}
                    </span>
                    <span className="muted">{account.last_login_at ? shortDate(account.last_login_at, locale) : t.admin.never}</span>
                    <span className="row-actions">
                      {own ? null : (
                        <>
                          <form action={setAccountStatusAction}>
                            <input type="hidden" name="id" value={account.id} />
                            <input type="hidden" name="status" value={blocked ? "active" : "blocked"} />
                            <button type="submit" className={blocked ? "btn btn--xs" : "btn-2 btn--xs btn--danger-text"}>
                              {blocked ? t.admin.unblock : t.admin.block}
                            </button>
                          </form>
                          <form action={forcePasswordResetAction}>
                            <input type="hidden" name="id" value={account.id} />
                            <button type="submit" className="btn-2 btn--xs">
                              {t.admin.forceReset}
                            </button>
                          </form>
                        </>
                      )}
                      <form action={endSessionsAction}>
                        <input type="hidden" name="id" value={account.id} />
                        <button type="submit" className="btn-2 btn--xs">
                          {t.admin.signOutAll}
                        </button>
                      </form>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        <p className="empty">{t.admin.noMatch}</p>
      )}
    </div>
  );
}
