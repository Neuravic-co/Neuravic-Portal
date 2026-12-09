import type { Metadata } from "next";
import Link from "next/link";
import { AuthHead } from "@/components/auth/auth-head";
import { EmailRequestForm } from "@/components/auth/email-request-form";
import { getI18n } from "@/lib/i18n/server";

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
