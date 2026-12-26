/** Date and number formatting shared by the server and the browser. Dates are YYYY-MM-DD and read as UTC. */

const DAY_MS = 86_400_000;

export const toUtc = (iso: string) => Date.parse(`${iso.slice(0, 10)}T00:00:00Z`);
export const isoDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);
export const addDays = (iso: string, days: number) => isoDay(toUtc(iso) + days * DAY_MS);
export const todayIso = (now = Date.now()) => isoDay(now);

/** Whole days from now until the date; negative once it has passed. */
export const daysUntil = (iso: string, now = Date.now()) => Math.ceil((toUtc(iso) - now) / DAY_MS);

/** "7 Dec 2026" in English, the Arabic equivalent otherwise. Empty input gives an em dash. */
export function shortDate(iso: string | null | undefined, locale: string) {
  if (!iso) return "—";
  return new Date(toUtc(iso)).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

export function longDate(iso: string, locale: string) {
  return new Date(toUtc(iso)).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

/** "Zeyad Wael" → "ZW". */
export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase() ?? "")
    .join("");
}

/** Splits a full name into the first word and the rest. */
export function splitName(name: string) {
  const [first = "", ...rest] = name.trim().split(/\s+/);
  return { first, second: rest.join(" ") };
}

/** The stroke-dasharray for a ring of radius 26 filled to `fraction` (0–1). */
export const RING = 163.4;
export const ringDash = (fraction: number) => `${(RING * Math.max(0, Math.min(1, fraction))).toFixed(1)} ${RING}`;

/** Makes text safe to place inside HTML or SVG markup. */
export const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
