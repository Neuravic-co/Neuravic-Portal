import "server-only";
import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { dataDirectory, db, plain } from "../../database/index.ts";
import type { Dictionary } from "../i18n/index.ts";

/** Certificates may be PDF, JPG or PNG, up to 5 MB. The type is checked from the file's first bytes, not its name. */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const SIGNATURES: [string, number[]][] = [
  ["pdf", [0x25, 0x50, 0x44, 0x46]],
  ["png", [0x89, 0x50, 0x4e, 0x47]],
  ["jpg", [0xff, 0xd8, 0xff]],
];

export type UploadProblem = "missing" | "too-big" | "wrong-type";

export function uploadProblemText(t: Dictionary, problem: UploadProblem) {
  return { missing: t.uploadMissing, "too-big": t.uploadTooBig, "wrong-type": t.uploadWrongType }[problem];
}

/** Checks an uploaded file and saves it under a random name. Returns the stored name, or what was wrong with it. */
export async function storeUpload(userId: number, file: FormDataEntryValue | null): Promise<{ stored: string; name: string } | { problem: UploadProblem }> {
  if (!(file instanceof File) || file.size === 0) return { problem: "missing" };
  if (file.size > MAX_UPLOAD_BYTES) return { problem: "too-big" };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const type = SIGNATURES.find(([, magic]) => magic.every((byte, i) => bytes[i] === byte))?.[0];
  if (!type) return { problem: "wrong-type" };

  const folder = join(dataDirectory(), "uploads", String(userId));
  await mkdir(folder, { recursive: true, mode: 0o700 });
  const stored = `${randomBytes(12).toString("hex")}.${type}`;
  await writeFile(join(folder, stored), bytes, { mode: 0o600 });
  return { stored, name: file.name.slice(0, 120) };
}

export type DocumentKind = "marriage" | "birth";
export type StoredDocument = { id: number; kind: DocumentKind; file_name: string; uploaded_at: string };

export function listDocuments(userId: number) {
  return plain<StoredDocument>(db().prepare("SELECT id, kind, file_name, uploaded_at FROM documents WHERE user_id = ? ORDER BY id").all(userId));
}

export function addDocument(userId: number, kind: DocumentKind, fileName: string, stored: string) {
  db().prepare("INSERT INTO documents (user_id, kind, file_name, stored_name) VALUES (?, ?, ?, ?)").run(userId, kind, fileName, stored);
}
