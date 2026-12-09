import "server-only";
import { db, plain } from "../../database/index.ts";

export type Policy = {
  kind: "medical" | "life";
  provider: string;
  plan: string;
  policy_number: string;
  card_number: string;
  network: string;
  cover: string;
  valid_from: string;
  valid_to: string;
};
export type Beneficiary = { id: number; name: string; relation: string; share: number };

export function getPolicies(userId: number) {
  const rows = plain<Policy>(db().prepare("SELECT * FROM insurance_policies WHERE user_id = ?").all(userId));
  return { medical: rows.find((row) => row.kind === "medical") ?? null, life: rows.find((row) => row.kind === "life") ?? null };
}

export function listBeneficiaries(userId: number) {
  return plain<Beneficiary>(db().prepare("SELECT id, name, relation, share FROM beneficiaries WHERE user_id = ? ORDER BY id").all(userId));
}

export function addBeneficiary(userId: number, name: string, relation: string, share: number) {
  db().prepare("INSERT INTO beneficiaries (user_id, name, relation, share) VALUES (?, ?, ?, ?)").run(userId, name, relation, share);
}

export function removeBeneficiary(userId: number, beneficiaryId: number) {
  db().prepare("DELETE FROM beneficiaries WHERE id = ? AND user_id = ?").run(beneficiaryId, userId);
}
