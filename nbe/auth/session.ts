import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { one, run, type UserRow } from "../../database/index.ts";
import { hashPassword } from "./password-hash.ts";

export { checkPassword, hashPassword, verifyPassword } from "./password-hash.ts";

const PRODUCTION = process.env.NODE_ENV === "production";
/** In production the `__Host-` prefix makes browsers refuse the cookie unless it is Secure, path "/" and has no Domain. */
export const SESSION_COOKIE = PRODUCTION ? "__Host-nv_session" : "nv_session";
const SESSION_DAYS = 14;

export type User = Omit<UserRow, "password_hash">;

/** Replaces a stored hash with one at today's cost. Called after a successful sign-in with an older hash. */
export async function upgradeHash(userId: number, password: string) {
  await run("UPDATE users SET password_hash = $1 WHERE id = $2", [await hashPassword(password), userId]);
}

/** A fixed hash to compare against when the email is unknown, so both paths take the same time. */
let decoyHash: Promise<string> | undefined;
export function decoy() {
  decoyHash ??= hashPassword(randomBytes(16).toString("hex"));
  return decoyHash;
}

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export async function startSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  await run("DELETE FROM sessions WHERE expires_at < $1", [Date.now()]);
  await run("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)", [hashToken(token), userId, expires]);
  await run("UPDATE users SET last_login_at = $1 WHERE id = $2", [new Date().toISOString(), userId]);

  (await cookies()).set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: PRODUCTION,
    path: "/",
    expires: new Date(expires),
  });
}

export async function endSession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) await run("DELETE FROM sessions WHERE token_hash = $1", [hashToken(token)]);
  jar.delete(SESSION_COOKIE);
}

/** Signs a person out everywhere except the browser making this request, for example after a password change. */
export async function endOtherSessions(userId: number) {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const keep = token ? hashToken(token) : "";
  await run("DELETE FROM sessions WHERE user_id = $1 AND token_hash != $2", [userId, keep]);
}

/** The signed-in user, or null. Cached for the length of one request. */
export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const row = await one<User>(
    `SELECT u.id, u.employee_id, u.full_name, u.email, u.job_title, u.department, u.office, u.phone, u.start_date,
            u.bio, u.role, u.created_at, u.last_login_at, u.email_verified_at, u.dob, u.nationality, u.languages,
            u.marital_status, u.personal_email, u.address, u.emergency_contact, u.work_phone, u.account_status,
            u.password_changed_at
     FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.expires_at > $2`,
    [hashToken(token), Date.now()],
  );
  return row ?? null;
});

export async function requireUser() {
  const user = await currentUser();
  if (!user) redirect("/login");
  return user;
}

/** The signed-in admin. Anyone else gets the not-found page, so the admin screens do not reveal themselves. */
export async function requireAdmin() {
  const user = await requireUser();
  if (user.role !== "admin") notFound();
  return user;
}
