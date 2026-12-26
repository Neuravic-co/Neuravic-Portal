"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { canManage } from "../auth/roles.ts";
import { requireUser } from "../auth/session.ts";
import { idFrom, text, type FormState } from "../utils/form.ts";
import { getI18n } from "../i18n/server.ts";
import { LEAVE_PARTS, LEAVE_TYPES, MAX_SICK_DAYS, planLeave, takenDays, usedByType, type LeavePart, type LeaveType } from "../rules/leave-rules.ts";
import { createLeave, decideLeave, deleteLeave, findLeave, listLeaves, listPendingFor } from "../services/leaves.ts";
import { storeUpload, uploadProblemText } from "../services/uploads.ts";
import type { Dictionary } from "../i18n/index.ts";

const startText = (t: Dictionary, problem: string) =>
  ({ weekend: t.weekendNo, holiday: t.holidayNo, taken: t.alreadyOff })[problem] ?? t.pickStart;

/** Asks for time off. Admins and managers are approved straight away; everyone else waits for their manager. */
export async function requestLeave(_previous: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const { t } = await getI18n();
  const values = { type: text(form, "type", 20), part: text(form, "part", 5), start: text(form, "start", 10), count: text(form, "count", 3), note: text(form, "note", 500) };
  const type = LEAVE_TYPES.includes(values.type as LeaveType) ? (values.type as LeaveType) : "annual";
  const part = LEAVE_PARTS.includes(values.part as LeavePart) ? (values.part as LeavePart) : "full";

  const mine = await listLeaves(user.id);
  const plan = planLeave({ type, part, start: values.start, count: Number(values.count) }, takenDays(mine), usedByType(mine)[type]);
  if (plan.problem) return { error: startText(t, plan.problem), values };
  if (plan.over) return { error: t.overText(t.leaveName[type]), values };

  await createLeave(user.id, { type, part, days: plan.days, amount: plan.amount, note: values.note, certificate: "", status: canManage(user.role) ? "approved" : "pending" });
  revalidatePath("/", "layout");
  redirect(`/calendar/leaves?sent=${type}`);
}

/** Reports sick days. Two days or more need a medical certificate (PDF, JPG or PNG). */
export async function reportSick(_previous: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const { t } = await getI18n();
  const values = { start: text(form, "start", 10), count: text(form, "count", 2), note: text(form, "note", 500) };
  const count = Math.max(1, Math.min(MAX_SICK_DAYS, Number(values.count) || 1));

  const mine = await listLeaves(user.id);
  const plan = planLeave({ type: "sick", part: "full", start: values.start, count }, takenDays(mine), usedByType(mine).sick);
  if (plan.problem) return { error: startText(t, plan.problem), values };
  if (plan.over) return { error: t.overText(t.leaveName.sick), values };

  const file = form.get("certificate");
  let certificate = "";
  if (file instanceof File && file.size > 0) {
    const upload = await storeUpload(user.id, file);
    if ("problem" in upload) return { error: uploadProblemText(t, upload.problem), values };
    certificate = upload.stored;
  } else if (count > 1) {
    return { error: t.certNeeded, values };
  }

  await createLeave(user.id, { type: "sick", part: "full", days: plan.days, amount: plan.amount, note: values.note, certificate, status: canManage(user.role) ? "approved" : "pending" });
  revalidatePath("/", "layout");
  redirect("/calendar/sick-leave?sent=sick");
}

/** Withdraws one of the person's own requests. */
export async function cancelLeave(form: FormData) {
  const user = await requireUser();
  const request = await findLeave(idFrom(form));
  if (request?.user_id === user.id) await deleteLeave(request.id);
  revalidatePath("/", "layout");
}

/** Approves or rejects someone else's request; only their approver may. */
export async function decideLeaveAction(form: FormData) {
  const user = await requireUser();
  const id = idFrom(form);
  const status = form.get("decision") === "approved" ? "approved" : "rejected";
  if ((await listPendingFor(user)).some((request) => request.id === id)) await decideLeave(id, status, user.id);
  revalidatePath("/", "layout");
}
