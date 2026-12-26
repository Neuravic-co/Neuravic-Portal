"use server";

import { revalidatePath } from "next/cache";
import { audit } from "../services/audit.ts";
import { endOtherSessions, hashPassword, requireUser, verifyPassword } from "../auth/session.ts";
import { passwordProblem } from "../auth/password-policy.ts";
import { allowAttempt, clearAttempts } from "../auth/rate-limit.ts";
import { one, run } from "../../database/index.ts";
import { secret, text, type FormState } from "../utils/form.ts";
import { getI18n } from "../i18n/server.ts";
import { saveBio as storeBio } from "../services/profile.ts";

export async function saveBio(_previous: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const { t } = await getI18n();
  const bio = text(form, "bio", 600);
  await storeBio(user.id, bio);
  revalidatePath("/", "layout");
  return { success: t.saved, values: { bio } };
}

export async function changePassword(_previous: FormState, form: FormData): Promise<FormState> {
  const user = await requireUser();
  const current = secret(form, "current");
  const next = secret(form, "password");
  const confirm = secret(form, "confirm");

  const fieldErrors: Record<string, string> = {};
  const problem = passwordProblem(next, { email: user.email, name: user.full_name });
  if (problem) fieldErrors.password = problem;
  else if (next === current) fieldErrors.password = "Choose a password you have not used before.";
  if (confirm !== next) fieldErrors.confirm = "The passwords do not match.";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  // Someone holding a stolen session must not be able to guess the current password without limit.
  if (!(await allowAttempt(`password-change:${user.id}`, 5))) {
    return { error: "Too many attempts. Wait 15 minutes and try again." };
  }
  const row = (await one<{ password_hash: string }>("SELECT password_hash FROM users WHERE id = $1", [user.id]))!;
  if (!(await verifyPassword(current, row.password_hash))) {
    return { fieldErrors: { current: "Your current password is not right." } };
  }
  await clearAttempts(`password-change:${user.id}`);

  await run("UPDATE users SET password_hash = $1, password_changed_at = $2 WHERE id = $3", [await hashPassword(next), new Date().toISOString(), user.id]);
  // A changed password must also end any session someone else may be holding.
  await endOtherSessions(user.id);
  await audit(user, "password.changed");
  revalidatePath("/", "layout");
  return { success: "Your password is changed." };
}
