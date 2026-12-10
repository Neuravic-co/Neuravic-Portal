import assert from "node:assert/strict";
import { test } from "node:test";
import { addUser, withTemporaryDatabase } from "./support.ts";

withTemporaryDatabase("uploads");
const { one } = await import("../../database/index.ts");
const { MAX_UPLOAD_BYTES, addDocument, listDocuments, storeUpload } = await import("../../nbe/services/uploads.ts");

const ada = await addUser("Ada");
const pdf = (size: number) => {
  const bytes = new Uint8Array(size);
  bytes.set([0x25, 0x50, 0x44, 0x46]);
  return new File([bytes], "certificate.pdf");
};

test("an uploaded file is kept in the database exactly as sent", async () => {
  const saved = await storeUpload(ada, new File(["%PDF-1.7 hello"], "marriage.pdf"));
  assert.ok("stored" in saved);
  const row = (await one<{ content: Buffer; user_id: number }>("SELECT content, user_id FROM files WHERE stored_name = $1", [saved.stored]))!;
  assert.equal(row.content.toString(), "%PDF-1.7 hello");
  assert.equal(row.user_id, ada);
  await addDocument(ada, "marriage", saved.name, saved.stored);
  assert.deepEqual((await listDocuments(ada)).map((document) => document.file_name), ["marriage.pdf"]);
});

test("a file over 4 MB, of the wrong type or missing is refused and not stored", async () => {
  const count = async () => (await one<{ n: number }>("SELECT COUNT(*) AS n FROM files"))!.n;
  const before = await count();
  assert.deepEqual(await storeUpload(ada, pdf(MAX_UPLOAD_BYTES + 1)), { problem: "too-big" });
  assert.deepEqual(await storeUpload(ada, new File(["just text"], "notes.pdf")), { problem: "wrong-type" });
  assert.deepEqual(await storeUpload(ada, null), { problem: "missing" });
  assert.equal(await count(), before);
});

test("a file of exactly the limit is accepted", async () => {
  assert.ok("stored" in (await storeUpload(ada, pdf(MAX_UPLOAD_BYTES))));
});
