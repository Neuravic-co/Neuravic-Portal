import "server-only";
import { one } from "../../database/index.ts";

export type Contract = {
  contract_ref: string;
  job_ref: string;
  offer_ref: string;
  position: string;
  reports_to: string;
  grade: string;
  monthly_salary: string;
  yearly_salary: string;
  housing_allowance: string;
  transport_allowance: string;
  job_posted_on: string;
  applied_on: string;
  interviewed_on: string;
  offer_sent_on: string;
  offer_accepted_on: string;
  signed_on: string;
  review_on: string;
};

const COLUMNS = `contract_ref, job_ref, offer_ref, position, reports_to, grade, monthly_salary, yearly_salary, housing_allowance,
  transport_allowance, job_posted_on, applied_on, interviewed_on, offer_sent_on, offer_accepted_on, signed_on, review_on`;

/** What everyone sees until the People team fills their contract in: every field blank, shown as a dash. */
export const BLANK_CONTRACT: Contract = {
  contract_ref: "",
  job_ref: "",
  offer_ref: "",
  position: "",
  reports_to: "",
  grade: "",
  monthly_salary: "",
  yearly_salary: "",
  housing_allowance: "",
  transport_allowance: "",
  job_posted_on: "",
  applied_on: "",
  interviewed_on: "",
  offer_sent_on: "",
  offer_accepted_on: "",
  signed_on: "",
  review_on: "",
};

/** The person's employment contract. Everyone has one to view; fields the People team has not filled in are blank. */
export async function getContract(userId: number): Promise<Contract> {
  return (await one<Contract>(`SELECT ${COLUMNS} FROM contracts WHERE user_id = $1`, [userId])) ?? BLANK_CONTRACT;
}
