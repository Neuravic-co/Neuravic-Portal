import type { Metadata } from "next";
import Link from "next/link";
import { AuthHead } from "@nfe/components/auth/auth-head";
import { EmailRequestForm } from "@nfe/components/auth/email-request-form";
import { getI18n } from "@nbe/i18n/server";

export const metadata: Metadata = { title: "Resend confirmation" };

export default async function ResendVerificationPage() {
  const { t } = await getI18n();
  return (
    <>
      <AuthHead title={t.resendTitle} sub={t.resendSub} />
      <EmailRequestForm kind="verify" />
      <Link href="/login" className="btn-2 auth-switch">
        {t.backToSignIn}
      </Link>
    </>
  );
}
