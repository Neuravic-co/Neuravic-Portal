import type { Metadata } from "next";
import { AdminHeader } from "@nfe/components/admin/admin-header";
import { createBackupAction } from "@nbe/actions/admin";
import { requireAdmin } from "@nbe/auth/session";
import { backupsToKeep, listBackups } from "@database/backup";
import { getI18n } from "@nbe/i18n/server";
import { shortDate } from "@nbe/utils/format";
import { backupEveryHours } from "@nbe/services/backups";

export const metadata: Metadata = { title: "Admin · Backups" };

const megabytes = (bytes: number, locale: string) => `${(bytes / (1024 * 1024)).toLocaleString(locale, { maximumFractionDigits: 1 })} MB`;

export default async function AdminBackupsPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  await requireAdmin();
  const { t, locale, num } = await getI18n();
  const backups = listBackups();
  const created = (await searchParams).notice === "created";

  return (
    <div className="col gap-28">
      <AdminHeader current="backups" message={created ? t.admin.created : undefined} />

      <section className="tcard tcard--spacious gap-14">
        <div className="section-head section-head--split">
          <div className="col gap-4">
            <h2 className="h2">{t.admin.backupsTitle}</h2>
            <p className="muted fs-14">{t.admin.backupsSub}</p>
          </div>
          <form action={createBackupAction}>
            <button type="submit" className="btn">
              {t.admin.backUpNow}
            </button>
          </form>
        </div>
        <p className="muted fs-14">{t.admin.scheduleNote(num(backupEveryHours()), num(backupsToKeep()))}</p>
        <p className="notice notice--warn notice--sm">{t.admin.offHostNote}</p>
        <p className="muted fs-13">
          {t.admin.scopeNote} {t.admin.restoreHelp}
        </p>
      </section>

      {backups.length > 0 ? (
        <div className="tcard people-table admin-table">
          <div className="tbl">
            <div>
              <div className="trow g-backups thead">
                <span>{t.admin.colFile}</span>
                <span>{t.admin.colSize}</span>
                <span>{t.admin.colCreated}</span>
                <span />
              </div>
              {backups.map((backup) => (
                <div key={backup.name} className="trow g-backups" data-backup={backup.name}>
                  <span className="ellipsis">{backup.name}</span>
                  <span className="muted">{megabytes(backup.bytes, locale)}</span>
                  <span className="muted">
                    {shortDate(backup.modified, locale)} · {backup.modified.slice(11, 16)}
                  </span>
                  <span className="row-actions">
                    <a href={`/api/admin/backups/${backup.name}`} className="btn-2 btn--xs" download>
                      {t.admin.download}
                    </a>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <p className="empty">{t.admin.noBackups}</p>
      )}
    </div>
  );
}
