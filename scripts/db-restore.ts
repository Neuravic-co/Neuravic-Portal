// Puts a backup in place of the database: npm run db:restore -- <backup file>
// Stop the portal first. The current database is kept next to it as *.before-restore-*.
import { resolve } from "node:path";
import { backupDirectory, isBackupName, listBackups, restoreBackup } from "../database/backup.ts";

const argument = process.argv[2];
if (!argument) {
  console.error("Usage: npm run db:restore -- <backup file or name>\n");
  const backups = listBackups();
  console.error(backups.length > 0 ? `Backups in ${backupDirectory()}:\n  ${backups.map((backup) => backup.name).join("\n  ")}` : `No backups in ${backupDirectory()}.`);
  process.exit(1);
}

const file = isBackupName(argument) ? resolve(backupDirectory(), argument) : resolve(argument);
try {
  const { restored, previous } = restoreBackup(file);
  console.log(`Restored ${restored}.${previous ? ` The previous database was kept as ${previous}.` : ""}\nStart the portal again.`);
} catch (error) {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
}
