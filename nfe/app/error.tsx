"use client";

import Link from "next/link";
import { useEffect } from "react";
import { BrandMark } from "@nfe/components/ui/brand-mark";
import { useI18n } from "@nfe/i18n/provider";

/** Shown when a page fails while rendering. Server errors arrive without details; `digest` matches the server log. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const { t } = useI18n();
  const digest = typeof error === "object" && error !== null && "digest" in error ? String(error.digest) : "";

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="problem" role="alert">
      <div className="tcard problem__card">
        <BrandMark size={44} className="problem__mark" />
        <h1 className="problem__title">{t.problem.errorTitle}</h1>
        <p className="problem__text">{t.problem.errorText}</p>
        {digest ? (
          <p className="problem__ref">
            {t.problem.reference}: {digest}
          </p>
        ) : null}
        <div className="problem__actions">
          <button type="button" className="btn" onClick={() => retry()}>
            {t.problem.tryAgain}
          </button>
          <Link href="/overview" className="btn-2">
            {t.problem.goHome}
          </Link>
        </div>
      </div>
    </main>
  );
}
