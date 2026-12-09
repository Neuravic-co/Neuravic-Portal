// Writes a backup of the database now: npm run db:backup (set PORTAL_DB_PATH to back up another file).
import { backupDirectory, createBackup, pruneBackups } from "../database/backup.ts";

const backup = createBackup();
const removed = pruneBackups();
console.log(`Backup written: ${backupDirectory()}/${backup.name} (${(backup.bytes / 1024).toFixed(0)} KB)`);
if (removed > 0) console.log(`Removed ${removed} old backup(s).`);
