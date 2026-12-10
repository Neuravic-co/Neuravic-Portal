import type { Metadata } from "next";
import Link from "next/link";
import { AuthHead } from "@nfe/components/auth/auth-head";
import { Notice } from "@nfe/components/ui/form-fields";
import { findToken } from "@nbe/auth/email-tokens";
import { getI18n } from "@nbe/i18n/server";
import { VerifyForm } from "./verify-form";

export const metadata: Metadata = { title: "Confirm your email", robots: { index: false } };

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  const { t } = await getI18n();
  const value = typeof token === "string" ? token : "";
  const valid = (await findToken(value, "verify")) !== null;

  return valid ? (
    <>
      <AuthHead title={t.verifyTitle} sub={t.verifySub} />
      <VerifyForm token={value} />
    </>
  ) : (
    <>
      <AuthHead title={t.verifyTitle} />
      <Notice tone="bad">{t.linkInvalid}</Notice>
      <Link href="/resend-verification" className="btn-2 auth-switch">
        {t.resendLink}
      </Link>
    </>
  );
}
