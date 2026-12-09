import type { Metadata } from "next";
import Link from "next/link";
import { AuthHead } from "@/components/auth/auth-head";
import { EmailRequestForm } from "@/components/auth/email-request-form";
import { getI18n } from "@/lib/i18n/server";

export const metadata: Metadata = { title: "Forgot password" };

export default async function ForgotPasswordPage() {
  const { t } = await getI18n();
  return (
    <>
      <AuthHead title={t.forgotTitle} sub={t.forgotSub} />
      <EmailRequestForm kind="reset" />
      <Link href="/login" className="btn-2 auth-switch">
        {t.backToSignIn}
      </Link>
    </>
  );
}
