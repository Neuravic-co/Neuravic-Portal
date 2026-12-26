"use client";

import { useEffect, useState } from "react";
import { useI18n } from "@nfe/i18n/provider";

/** "Live · Updated 10:42:07": a ticking clock showing the page is current. */
export function LiveStatus() {
  const { t, locale } = useI18n();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  const time = now === null ? "" : new Date(now).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  return (
    <span className="pill live">
      <span className="live__dot" aria-hidden="true" />
      {t.live} · {t.updated} <span suppressHydrationWarning>{time}</span>
    </span>
  );
}
