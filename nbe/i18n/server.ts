import "server-only";
import { cookies } from "next/headers";
import { cache } from "react";
import { asLang, asTheme, i18n, LANG_COOKIE, THEME_COOKIE } from "./index.ts";

/** The language and theme the person picked, from their cookies. Cached for one request. */
export const getPreferences = cache(async () => {
  const jar = await cookies();
  return { lang: asLang(jar.get(LANG_COOKIE)?.value), theme: asTheme(jar.get(THEME_COOKIE)?.value) };
});

/** Copy and formatting in the person's language, for Server Components and Server Actions. */
export async function getI18n() {
  return i18n((await getPreferences()).lang);
}
