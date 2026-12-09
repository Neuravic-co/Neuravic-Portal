import type { Metadata } from "next";
import Link from "next/link";
import { AuthHead } from "@nfe/components/auth/auth-head";
import { getI18n } from "@nbe/i18n/server";
import { SignupForm } from "./signup-form";

export const metadata: Metadata = { title: "Create account" };

export default async function SignupPage() {
  const { t } = await getI18n();
  return (
    <>
      <AuthHead title={t.createAccount} sub={t.authSubUp} />
      <SignupForm />
      <div className="auth-or">{t.or}</div>
      <Link href="/login" className="btn-2 auth-switch">
        {t.toSignIn}
      </Link>
      <p className="muted auth-note">{t.signinNote}</p>
    </>
  );
}
