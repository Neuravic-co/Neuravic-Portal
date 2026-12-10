"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { createToken } from "../auth/email-tokens.ts";
import { hashPassword, requireAdmin } from "../auth/session.ts";
import { mailEnabled, resetPasswordMessage, sendMail } from "../email/mail.ts";
import { audit } from "../services/audit.ts";
import { endAllSessions, findAccount, invalidatePassword, setAccountStatus } from "../services/admin.ts";

const PEOPLE = "/admin/people";

/** The admin making the request and the account the form points at; sends them back with a message if it is gone. */
async function adminAndAccount(form: FormData) {
  const admin = await requireAdmin();
  const id = Number(form.get("id"));
  const account = Number.isInteger(id) ? await findAccount(id) : null;
  if (!account) redirect(`${PEOPLE}?notice=missing`);
  return { admin, account };
}

/** Back to the People list with a one-line result (the page turns the code into text). */
const back = (notice: string, who: string) => redirect(`${PEOPLE}?notice=${notice}&who=${encodeURIComponent(who)}`);

/** Blocks or unblocks an account. A blocked person is signed out at once and cannot sign in. Nobody can block themselves. */
export async function setAccountStatusAction(form: FormData) {
  const { admin, account } = await adminAndAccount(form);
  const status = form.get("status") === "blocked" ? "blocked" : "active";
  if (account.id === admin.id) back("self", account.full_name);
  await setAccountStatus(account.id, status);
  await audit(admin, status === "blocked" ? "account.blocked" : "account.unblocked", account.email);
  back(status, account.full_name);
}

/** Signs the person out of every browser. */
export async function endSessionsAction(form: FormData) {
  const { admin, account } = await adminAndAccount(form);
  await endAllSessions(account.id);
  await audit(admin, "sessions.ended", account.email);
  back("signedOut", account.full_name);
}

/**
 * Forces a password reset: the current password stops working, the person is signed out everywhere, and they get a
 * single-use link to choose a new one. Needs email; without it the person would be locked out with no way back.
 */
export async function forcePasswordResetAction(form: FormData) {
  const { admin, account } = await adminAndAccount(form);
  if (account.id === admin.id) back("self", account.full_name);
  if (!mailEnabled()) back("noMail", account.full_name);
  await invalidatePassword(account.id, await hashPassword(randomBytes(24).toString("base64url")));
  const message = resetPasswordMessage(account.full_name, await createToken(account.id, "reset"));
  await sendMail(account.email, message.subject, message.text);
  await audit(admin, "password.reset.forced", account.email);
  back("reset", account.full_name);
}
