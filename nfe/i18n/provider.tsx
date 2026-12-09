"use client";

import { createContext, useContext, useMemo } from "react";
import { i18n, type I18n, type Lang } from "../../nbe/i18n";

const I18nContext = createContext<I18n>(i18n("en"));

/** Makes the person's language available to every Client Component below it. */
export function I18nProvider({ lang, children }: { lang: Lang; children: React.ReactNode }) {
  const value = useMemo(() => i18n(lang), [lang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
