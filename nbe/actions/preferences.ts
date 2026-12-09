"use server";

import { cookies } from "next/headers";
import { asLang, asTheme, LANG_COOKIE, THEME_COOKIE } from "../i18n/index.ts";

const YEAR = 60 * 60 * 24 * 365;
const options = { httpOnly: true, sameSite: "lax" as const, secure: process.env.NODE_ENV === "production", path: "/", maxAge: YEAR };

/** Remembers the language. Setting a cookie re-renders the page in the same response. */
export async function setLanguage(lang: string) {
  (await cookies()).set(LANG_COOKIE, asLang(lang), options);
}

export async function setTheme(theme: string) {
  (await cookies()).set(THEME_COOKIE, asTheme(theme), options);
}
