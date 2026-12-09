import "server-only";
import { backupDirectory, createBackup, listBackups, pruneBackups } from "../../database/backup.ts";

const HOUR_MS = 60 * 60 * 1000;
const globalForBackups = globalThis as unknown as { portalBackupTimer?: NodeJS.Timeout };

/** Hours between automatic backups (PORTAL_BACKUP_EVERY_HOURS, default 24). */
export const backupEveryHours = () => {
  const hours = Number(process.env.PORTAL_BACKUP_EVERY_HOURS);
  return Number.isFinite(hours) && hours >= 1 ? hours : 24;
};

/** Makes a backup when the newest one is older than the interval, then removes the oldest ones. */
export function backUpIfDue(now = Date.now()) {
  const newest = listBackups()[0];
  if (newest && now - Date.parse(newest.modified) < backupEveryHours() * HOUR_MS) return null;
  const backup = createBackup(new Date(now));
  const removed = pruneBackups();
  console.info(`Database backup ${backup.name} written to ${backupDirectory()} (${removed} old removed)`);
  return backup;
}

/**
 * Starts the automatic backups: one shortly after the server starts, then a check every hour. Switch off with
 * PORTAL_BACKUP=off. A failed backup is logged and tried again next hour; it never stops the portal.
 */
export function startBackupSchedule() {
  if (process.env.PORTAL_BACKUP === "off" || globalForBackups.portalBackupTimer) return;
  const run = () => {
    try {
      backUpIfDue();
    } catch (error) {
      console.error("Database backup failed", error);
    }
  };
  setTimeout(run, 30_000).unref();
  globalForBackups.portalBackupTimer = setInterval(run, HOUR_MS);
  globalForBackups.portalBackupTimer.unref();
}

