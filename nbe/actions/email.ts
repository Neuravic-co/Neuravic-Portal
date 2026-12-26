"use server";

import { redirect } from "next/navigation";
import { audit } from "../services/audit.ts";
import { clientKey } from "../auth/client-key.ts";
import { one, run } from "../../database/index.ts";
import { consumeToken, createToken, findToken } from "../auth/email-tokens.ts";
import { EMAIL_PATTERN, secret, text, type FormState } from "../utils/form.ts";
import { hashPassword } from "../auth/session.ts";
import { mailEnabled, resetPasswordMessage, sendMail, verifyEmailMessage } from "../email/mail.ts";
import { passwordProblem } from "../auth/password-policy.ts";
import { allowAttempt, clearAttempts } from "../auth/rate-limit.ts";

type Person = { id: number; full_name: string; email: string; email_verified_at: string | null };

const SENT = "If an account exists for that address, we have emailed it a link. Check your inbox.";
const TOO_MANY: FormState = { error: "Too many requests. Try again in 15 minutes." };
const BAD_LINK = "This link is invalid or has expired. Ask for a new one.";

function findPerson(email: string) {
  return one<Person>("SELECT id, full_name, email, email_verified_at FROM users WHERE email = $1", [email]);
}

/** Limits per caller and for everyone together, so the form cannot be used to flood anybody's inbox. */
async function allowRequest(kind: string) {
  return (await allowAttempt(`${kind}:${await clientKey()}`, 5)) && (await allowAttempt(`${kind}-all`, 300));
}

/** Asks for a new confirmation email. The answer is the same whether or not the address has an account. */
export async function requestVerification(_previous: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email", 200).toLowerCase();
  const values = { email };
  if (!EMAIL_PATTERN.test(email)) return { error: "Enter a valid email address.", values };
  if (!mailEnabled()) return { error: "Email is not set up on this portal. Ask an administrator.", values };
  if (!(await allowRequest("verify-request"))) return { ...TOO_MANY, values };

  const person = await findPerson(email);
  if (person && !person.email_verified_at && (await allowAttempt(`mail:${email}`, 3))) {
    const message = verifyEmailMessage(person.full_name, await createToken(person.id, "verify"));
    await sendMail(person.email, message.subject, message.text);
  }
  return { success: SENT, values };
}

/** Uses the link from the confirmation email. It is a button press, not a plain link visit, so mail scanners cannot use it up. */
export async function verifyEmail(_previous: FormState, form: FormData): Promise<FormState> {
  const userId = await consumeToken(text(form, "token", 100), "verify");
  if (userId === null) return { error: BAD_LINK };
  const person = await one<{ email: string }>("SELECT email FROM users WHERE id = $1", [userId]);
  await run("UPDATE users SET email_verified_at = COALESCE(email_verified_at, $1) WHERE id = $2", [new Date().toISOString(), userId]);
  await audit({ id: userId, email: person?.email }, "email.verified");
  redirect("/login?notice=verified");
}

/** Sends a password reset link. The answer is the same whether or not the address has an account. */
export async function requestReset(_previous: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email", 200).toLowerCase();
  const values = { email };
  if (!EMAIL_PATTERN.test(email)) return { error: "Enter a valid email address.", values };
  if (!mailEnabled()) {
    return { error: "Resetting by email is not set up on this portal. Ask an administrator to reset your password.", values };
  }
  if (!(await allowRequest("reset-request"))) return { ...TOO_MANY, values };

  const person = await findPerson(email);
  if (person && (await allowAttempt(`mail:${email}`, 3))) {
    const message = resetPasswordMessage(person.full_name, await createToken(person.id, "reset"));
    await sendMail(person.email, message.subject, message.text);
    await audit({ id: person.id, email }, "password.reset.requested");
  }
  return { success: SENT, values };
}

/** Sets a new password from a reset link, signs the account out everywhere, and lifts any sign-in lock on it. */
export async function resetPassword(_previous: FormState, form: FormData): Promise<FormState> {
  const token = text(form, "token", 100);
  const userId = await findToken(token, "reset");
  if (userId === null) return { error: BAD_LINK };
  const person = await one<{ full_name: string; email: string }>("SELECT full_name, email FROM users WHERE id = $1", [userId]);
  if (!person) return { error: BAD_LINK };

  const password = secret(form, "password");
  const confirm = secret(form, "confirm");
  const fieldErrors: Record<string, string> = {};
  const problem = passwordProblem(password, { email: person.email, name: person.full_name });
  if (problem) fieldErrors.password = problem;
  if (confirm !== password) fieldErrors.confirm = "The passwords do not match.";
  if (Object.keys(fieldErrors).length > 0) return { fieldErrors };

  // Used up only now, so a typo in the new password does not waste the link. A second use of it fails here.
  if ((await consumeToken(token, "reset")) === null) return { error: BAD_LINK };

  await run("UPDATE users SET password_hash = $1, email_verified_at = COALESCE(email_verified_at, $2) WHERE id = $3", [
    await hashPassword(password),
    new Date().toISOString(),
    userId,
  ]);
  // Whoever held the old password, or a stolen session, is signed out.
  await run("DELETE FROM sessions WHERE user_id = $1", [userId]);
  await clearAttempts(`signin-account:${person.email}`);
  await audit({ id: userId, email: person.email }, "password.reset");
  redirect("/login?notice=password-reset");
}
