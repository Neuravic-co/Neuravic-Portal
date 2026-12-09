import { readFileSync } from "node:fs";
import { join } from "node:path";
import { backupDirectory, isBackupName } from "@database/backup";
import { currentUser } from "@nbe/auth/session";
import { audit } from "@nbe/services/audit";

/**
 * Downloads one database backup, so a copy can be kept off the server. Admins only, and the name must be one the
 * portal itself made, so no other file can be asked for. A backup holds everyone's password hashes: each download is
 * written to the audit log.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const user = await currentUser();
  const { name } = await params;
  // Everyone but an admin gets the same answer, whether or not the file exists.
  if (user?.role !== "admin" || !isBackupName(name)) return new Response("Not found.", { status: 404 });

  let file: Buffer;
  try {
    file = readFileSync(join(backupDirectory(), name));
  } catch {
    return new Response("Not found.", { status: 404 });
  }
  audit(user, "backup.downloaded", name);
  return new Response(new Uint8Array(file), {
    headers: {
      "Content-Type": "application/vnd.sqlite3",
      "Content-Disposition": `attachment; filename="${name}"`,
      "Content-Length": String(file.length),
      "Cache-Control": "private, no-store",
    },
  });
}
