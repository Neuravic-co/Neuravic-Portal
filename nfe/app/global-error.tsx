"use client";

import { BrandMark } from "@nfe/components/ui/brand-mark";
import "./globals.css";

/**
 * The last resort, when the root layout itself fails. It replaces the whole document and has no language cookie to
 * read, so it says everything in both languages.
 */
export default function GlobalError({ retry }: { error: unknown; retry: () => void }) {
  return (
    <html lang="en" data-theme="light">
      <body>
        <title>Neuravic Portal</title>
        <main className="problem" role="alert">
          <div className="tcard problem__card">
            <BrandMark size={44} className="problem__mark" />
            <h1 className="problem__title">Something went wrong</h1>
            <p className="problem__text">We could not show this page. Try again, and tell IT if it keeps happening.</p>
            <h2 className="problem__title" dir="rtl" lang="ar">
              حدث خطأ ما
            </h2>
            <p className="problem__text" dir="rtl" lang="ar">
              تعذّر عرض هذه الصفحة. حاول مرة أخرى، وأبلغ فريق تقنية المعلومات إن تكرر.
            </p>
            <div className="problem__actions">
              <button type="button" className="btn" onClick={() => retry()}>
                Try again · حاول مرة أخرى
              </button>
            </div>
          </div>
        </main>
      </body>
    </html>
  );
}
