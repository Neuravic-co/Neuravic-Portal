import type { Metadata } from "next";
import Link from "next/link";
import { AuthHead } from "@nfe/components/auth/auth-head";
import { Notice } from "@nfe/components/ui/form-fields";
import { findToken } from "@nbe/auth/email-tokens";
import { getI18n } from "@nbe/i18n/server";
import { ResetForm } from "./reset-form";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string | string[] }> }) {
  const { token } = await searchParams;
  const { t } = await getI18n();
  const value = typeof token === "string" ? token : "";
  const valid = (await findToken(value, "reset")) !== null;

  return valid ? (
    <>
      <AuthHead title={t.resetTitle} sub={t.resetSub} />
      <ResetForm token={value} />
    </>
  ) : (
    <>
      <AuthHead title={t.resetTitle} />
      <Notice tone="bad">{t.linkInvalid}</Notice>
      <Link href="/forgot-password" className="btn-2 auth-switch">
        {t.askNewReset}
      </Link>
    </>
  );
}
