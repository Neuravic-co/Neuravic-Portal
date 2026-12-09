import { chmodSync, copyFileSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { basename, dirname, join, resolve } from "node:path";
import { databaseFile, dataDirectory, db } from "./index.ts";

export type BackupFile = { name: string; bytes: number; modified: string };

/** `portal-2027-01-04T10-20-30-123Z.db`: sorts by time, and safe to put in a URL or a download name. */
const BACKUP_NAME = /^portal-\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z\.db$/;
export const isBackupName = (name: string) => BACKUP_NAME.test(name);

/** Where backups are kept: PORTAL_BACKUP_DIR, or a `backups` folder beside the database (the Docker volume). */
export const backupDirectory = () => {
  const configured = process.env.PORTAL_BACKUP_DIR;
  return configured ? resolve(/*turbopackIgnore: true*/ configured) : join(dataDirectory(), "backups");
};

/** How many backups to keep (PORTAL_BACKUP_KEEP, default 14). */
export function backupsToKeep() {
  const keep = Number(process.env.PORTAL_BACKUP_KEEP);
  return Number.isInteger(keep) && keep >= 1 ? keep : 14;
}

const describe = (directory: string, name: string): BackupFile => {
  const stats = statSync(join(directory, name));
  return { name, bytes: stats.size, modified: stats.mtime.toISOString() };
};

/** Existing backups, newest first. */
export function listBackups(): BackupFile[] {
  const directory = backupDirectory();
  if (!existsSync(directory)) return [];
  return readdirSync(directory)
    .filter(isBackupName)
    .map((name) => describe(directory, name))
    .sort((a, b) => b.name.localeCompare(a.name));
}

/**
 * Writes a consistent copy of the live database with `VACUUM INTO`. It is safe while the portal is running: readers and
 * writers are not blocked, and the copy holds everything committed when it started. Uploaded files are not included.
 */
export function createBackup(now = new Date()): BackupFile {
  const directory = backupDirectory();
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const name = `portal-${now.toISOString().replace(/[:.]/g, "-")}.db`;
  const target = join(directory, name);
  db().exec(`VACUUM INTO '${target.replace(/'/g, "''")}'`);
  // The copy holds password hashes, so keep it readable by the server's own user only (no effect on Windows).
  chmodSync(target, 0o600);
  return describe(directory, name);
}

/** Deletes all but the newest `keep` backups and returns how many were removed. */
export function pruneBackups(keep = backupsToKeep()) {
  const directory = backupDirectory();
  const old = listBackups().slice(keep);
  for (const backup of old) rmSync(join(directory, backup.name), { force: true });
  return old.length;
}

/** Opens a backup read-only and checks it is an intact portal database. Returns a reason when it is not. */
export function backupProblem(file: string): string | null {
  if (!existsSync(file)) return `${file} does not exist`;
  let copy: DatabaseSync | undefined;
  try {
    copy = new DatabaseSync(file, { readOnly: true });
    const check = copy.prepare("PRAGMA integrity_check").get() as { integrity_check: string };
    if (check.integrity_check !== "ok") return `integrity check failed: ${check.integrity_check}`;
    if (!copy.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = 'users'").get()) return "it is not a portal database (no users table)";
    return null;
  } catch (error) {
    return error instanceof Error ? error.message : String(error);
  } finally {
    copy?.close();
  }
}

/**
 * Puts a backup in place of the database. Run it only while the portal is stopped. The current database is kept next
 * to it as `<name>.before-restore-<time>`, so a restore can itself be undone.
 */
export function restoreBackup(backup: string, target = databaseFile(), now = new Date()) {
  const problem = backupProblem(backup);
  if (problem) throw new Error(`Not restoring: ${problem}`);
  mkdirSync(dirname(target), { recursive: true, mode: 0o700 });
  let previous: string | null = null;
  if (existsSync(target)) {
    previous = `${target}.before-restore-${now.toISOString().replace(/[:.]/g, "-")}`;
    renameSync(target, previous);
  }
  // Leftover write-ahead files belong to the old database and would corrupt the restored one.
  for (const suffix of ["-wal", "-shm"]) rmSync(`${target}${suffix}`, { force: true });
  copyFileSync(backup, target);
  chmodSync(target, 0o600);
  return { restored: basename(backup), previous };
}
