import "server-only";
import { db, plain } from "../../database/index.ts";
import type { BenefitCategory, BenefitCity } from "../../database/seed-data.ts";

export type { BenefitCategory, BenefitCity };
export const BENEFIT_CATEGORIES: BenefitCategory[] = ["food", "home", "tech", "fitness", "shopping", "travel"];

export type Benefit = {
  id: number;
  category: BenefitCategory;
  partner: string;
  city: BenefitCity;
  deal_en: string;
  deal_ar: string;
  text_en: string;
  text_ar: string;
  how_en: string;
  how_ar: string;
  added_on: string;
};

export function listBenefits() {
  return plain<Benefit>(db().prepare("SELECT * FROM benefits ORDER BY id").all());
}
