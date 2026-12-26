import "server-only";
import { query, run } from "../../database/index.ts";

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

export async function getPolicies(userId: number) {
  const rows = await query<Policy>("SELECT * FROM insurance_policies WHERE user_id = $1", [userId]);
  return { medical: rows.find((row) => row.kind === "medical") ?? null, life: rows.find((row) => row.kind === "life") ?? null };
}

export function listBeneficiaries(userId: number) {
  return query<Beneficiary>("SELECT id, name, relation, share FROM beneficiaries WHERE user_id = $1 ORDER BY id", [userId]);
}

export async function addBeneficiary(userId: number, name: string, relation: string, share: number) {
  await run("INSERT INTO beneficiaries (user_id, name, relation, share) VALUES ($1, $2, $3, $4)", [userId, name, relation, share]);
}

export async function removeBeneficiary(userId: number, beneficiaryId: number) {
  await run("DELETE FROM beneficiaries WHERE id = $1 AND user_id = $2", [beneficiaryId, userId]);
}
