import { ar } from "./ar.ts";
import { en, type Dictionary } from "./en.ts";

export type { Dictionary };
export type Lang = "en" | "ar";
export type Theme = "light" | "dark";

export const LANGS: { id: Lang; label: string }[] = [
  { id: "en", label: "English" },
  { id: "ar", label: "العربية" },
];

/** Cookies that remember the person's choices, read on the server so the first paint is already right. */
export const LANG_COOKIE = "nv_lang";
export const THEME_COOKIE = "nv_theme";

export const asLang = (value: string | undefined): Lang => (value === "ar" ? "ar" : "en");
export const asTheme = (value: string | undefined): Theme => (value === "dark" ? "dark" : "light");

export const dictionary = (lang: Lang): Dictionary => (lang === "ar" ? ar : en);

/** Everything a page needs to speak the person's language: the copy, the text direction and number/date formats. */
export function i18n(lang: Lang) {
  const locale = lang === "ar" ? "ar-EG" : "en-GB";
  return {
    lang,
    t: dictionary(lang),
    dir: lang === "ar" ? ("rtl" as const) : ("ltr" as const),
    locale,
    /** Picks the right half of an { en, ar } pair stored with the data. */
    pick: <T,>(value: { en: T; ar: T }) => value[lang],
    /** Reads the column for this language from a row that stores both, e.g. local(tool, "category") → category_ar. */
    local: <K extends string>(row: { [P in `${K}_en` | `${K}_ar`]: string }, key: K) => row[`${key}_${lang}`],
    num: (value: number) => value.toLocaleString(locale),
  };
}

export type I18n = ReturnType<typeof i18n>;
