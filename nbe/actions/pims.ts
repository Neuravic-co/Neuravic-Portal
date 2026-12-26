"use server";

import { revalidatePath } from "next/cache";
import { isAdmin } from "../auth/roles.ts";
import { requireUser } from "../auth/session.ts";
import { idFrom, text, type FormState } from "../utils/form.ts";
import { getI18n } from "../i18n/server.ts";
import { addChild, removeChild } from "../services/family.ts";
import { addBeneficiary, removeBeneficiary } from "../services/insurance.ts";
import { asMarital, saveMaritalStatus } from "../services/profile.ts";
import { createTicket } from "../services/tickets.ts";
import { addDocument, storeUpload, uploadProblemText, type DocumentKind } from "../services/uploads.ts";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const refresh = () => revalidatePath("/pims", "layout");

/** Civil status and insurance are view-only for everyone but admins; the server decides, not the page. */
async function requireAdmin() {
  const user = await requireUser();
  if (!isAdmin(user.role)) throw new Error("Forbidden");
  return user;
}

export async function setMaritalStatus(form: FormData) {
  const user = await requireAdmin();
  await saveMaritalStatus(user.id, asMarital(text(form, "status", 10)));
  refresh();
}

export async function addChildRecord(_previous: FormState, form: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const { t } = await getI18n();
  const name = text(form, "name", 120);
  const dob = text(form, "dob", 10);
  const values = { name, dob };
  if (name.length < 2) return { error: t.errName, values };
  if (!DATE_PATTERN.test(dob) || dob > new Date().toISOString().slice(0, 10)) return { error: t.errDob, values };
  await addChild(user.id, name, dob);
  refresh();
  return { success: t.okKid(name) };
}

export async function removeChildRecord(form: FormData) {
  const user = await requireAdmin();
  await removeChild(user.id, idFrom(form));
  refresh();
}

export async function addBeneficiaryRecord(_previous: FormState, form: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const { t } = await getI18n();
  const name = text(form, "name", 120);
  const relation = text(form, "relation", 60);
  const share = Number(text(form, "share", 3));
  const values = { name, relation, share: text(form, "share", 3) };
  if (name.length < 2) return { error: t.errName, values };
  if (!Number.isInteger(share) || share < 1 || share > 100) return { error: t.errShare, values };
  await addBeneficiary(user.id, name, relation, share);
  refresh();
  return { success: t.okBenef(name) };
}

export async function removeBeneficiaryRecord(form: FormData) {
  const user = await requireAdmin();
  await removeBeneficiary(user.id, idFrom(form));
  refresh();
}

/** Asks IT for equipment by opening a hardware ticket for them. */
export async function requestEquipment(): Promise<FormState> {
  const user = await requireUser();
  const { t } = await getI18n();
  await createTicket(user.id, { category: "hardware", priority: "normal", subject: t.requestEqBtn, details: `Equipment request from ${user.full_name}.` });
  revalidatePath("/support", "layout");
  return { success: t.reqSent };
}

export async function uploadFamilyDocument(_previous: FormState, form: FormData): Promise<FormState> {
  const user = await requireAdmin();
  const kind: DocumentKind = form.get("kind") === "marriage" ? "marriage" : "birth";
  const saved = await storeUpload(user.id, form.get("file"));
  if ("problem" in saved) return { error: uploadProblemText((await getI18n()).t, saved.problem) };
  await addDocument(user.id, kind, saved.name, saved.stored);
  refresh();
  return { success: saved.name };
}
