import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readdirSync, writeFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { addUser, withTemporaryDatabase } from "./support.ts";

withTemporaryDatabase("backup");
process.env.PORTAL_BACKUP_DIR = mkdtempSync(join(tmpdir(), "portal-backups-"));
const { db } = await import("../../database/index.ts");
const { backupDirectory, backupProblem, createBackup, isBackupName, listBackups, pruneBackups, restoreBackup } = await import("../../database/backup.ts");

addUser(db(), "Ada", "admin");

const emails = (file: string) => {
  const copy = new DatabaseSync(file, { readOnly: true });
  try {
    return (copy.prepare("SELECT email FROM users ORDER BY id").all() as { email: string }[]).map((row) => row.email);
  } finally {
    copy.close();
  }
};
const at = (seconds: number) => new Date(Date.UTC(2027, 0, 4, 10, 0, seconds));

test("a backup is a complete, intact copy of the live database", () => {
  const backup = createBackup(at(1));
  assert.ok(isBackupName(backup.name));
  assert.ok(backup.bytes > 0);
  assert.equal(backupProblem(join(backupDirectory(), backup.name)), null);
  assert.deepEqual(emails(join(backupDirectory(), backup.name)), ["ada@example.com"]);
});

test("a later change to the database does not alter an earlier backup", () => {
  const before = createBackup(at(2));
  addUser(db(), "Ben");
  assert.deepEqual(emails(join(backupDirectory(), before.name)), ["ada@example.com"]);
  const after = createBackup(at(3));
  assert.deepEqual(emails(join(backupDirectory(), after.name)), ["ada@example.com", "ben@example.com"]);
});

test("backups are listed newest first and pruning keeps only the newest ones", () => {
  createBackup(at(4));
  createBackup(at(5));
  const names = listBackups().map((backup) => backup.name);
  assert.deepEqual(names, [...names].sort().reverse());
  assert.ok(names.length >= 5);
  const removed = pruneBackups(2);
  assert.equal(removed, names.length - 2);
  assert.deepEqual(listBackups().map((backup) => backup.name), names.slice(0, 2));
});

test("only names the portal made are accepted, so a download or restore cannot reach another file", () => {
  assert.equal(isBackupName("portal-2027-01-04T10-00-01-000Z.db"), true);
  for (const name of ["../portal.db", "portal.db", "portal-2027-01-04T10-00-01-000Z.db/../x", "..\portal.db", "portal-x.db", ""]) assert.equal(isBackupName(name), false, name);
});

test("a missing, empty or foreign file is not accepted as a backup", () => {
  const folder = mkdtempSync(join(tmpdir(), "portal-bad-"));
  assert.match(String(backupProblem(join(folder, "nope.db"))), /does not exist/);
  const text = join(folder, "text.db");
  writeFileSync(text, "this is not a database");
  assert.notEqual(backupProblem(text), null);
  const other = join(folder, "other.db");
  const foreign = new DatabaseSync(other);
  foreign.exec("CREATE TABLE things (id INTEGER)");
  foreign.close();
  assert.match(String(backupProblem(other)), /not a portal database/);
});

test("restoring replaces the database, keeps the old one aside and drops its leftover write-ahead files", () => {
  const backup = listBackups()[0];
  const folder = mkdtempSync(join(tmpdir(), "portal-restore-"));
  const target = join(folder, "portal.db");
  const old = new DatabaseSync(target);
  old.exec("CREATE TABLE users (id INTEGER, email TEXT); INSERT INTO users VALUES (1, 'old@example.com')");
  old.close();
  writeFileSync(`${target}-wal`, "stale");
  writeFileSync(`${target}-shm`, "stale");

  const { previous } = restoreBackup(join(backupDirectory(), backup.name), target, at(30));
  assert.ok(previous && existsSync(previous), "the previous database is kept");
  assert.deepEqual(emails(previous!), ["old@example.com"]);
  assert.equal(existsSync(`${target}-wal`), false);
  assert.equal(existsSync(`${target}-shm`), false);
  assert.ok(emails(target).includes("ada@example.com"));
});

test("a bad backup is refused and the current database is left alone", () => {
  const folder = mkdtempSync(join(tmpdir(), "portal-refuse-"));
  const target = join(folder, "portal.db");
  const current = new DatabaseSync(target);
  current.exec("CREATE TABLE users (id INTEGER, email TEXT); INSERT INTO users VALUES (1, 'keep@example.com')");
  current.close();
  const bad = join(folder, "bad.db");
  writeFileSync(bad, "garbage");
  assert.throws(() => restoreBackup(bad, target), /Not restoring/);
  assert.deepEqual(emails(target), ["keep@example.com"]);
  assert.deepEqual(readdirSync(folder).sort(), ["bad.db", "portal.db"]);
});
