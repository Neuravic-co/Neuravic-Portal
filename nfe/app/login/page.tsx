import type { Metadata } from "next";
import Link from "next/link";
import { AuthHead } from "@nfe/components/auth/auth-head";
import { Notice } from "@nfe/components/ui/form-fields";
import { getI18n } from "@nbe/i18n/server";
import { LoginForm } from "./login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ notice?: string | string[] }> }) {
  const { notice } = await searchParams;
  const { t } = await getI18n();
  const notices: Record<string, string> = {
    "check-email": t.noticeCheckEmail,
    verified: t.noticeVerified,
    "password-reset": t.noticePasswordReset,
  };
  const message = typeof notice === "string" ? notices[notice] : undefined;

  return (
    <>
      <AuthHead title={t.signIn} sub={t.authSubIn} />
      {message ? <Notice tone="ok">{message}</Notice> : null}
      <LoginForm />
      <div className="auth-links">
        <Link href="/forgot-password">{t.forgotLink}</Link>
        <Link href="/resend-verification">{t.resendLink}</Link>
      </div>
      <div className="auth-or">{t.or}</div>
      <Link href="/signup" className="btn-2 auth-switch">
        {t.toCreate}
      </Link>
      <p className="muted auth-note">{t.signinNote}</p>
    </>
  );
}
