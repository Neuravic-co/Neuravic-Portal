export type FormState = {
  error?: string;
  success?: string;
  fieldErrors?: Record<string, string>;
  /** What the person typed, sent back so a failed submit does not clear the form. Never includes passwords. */
  values?: Record<string, string>;
};

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function text(form: FormData, key: string, max = 200) {
  const value = form.get(key);
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/** The largest value the database's id columns hold. */
const MAX_ID = 2_147_483_647;

/** A row id from user input, or 0 (which no row has) when it is anything else. The database rejects other values. */
export function parseId(value: unknown) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= MAX_ID ? id : 0;
}

export const idFrom = (form: FormData, key = "id") => parseId(form.get(key));

export function secret(form: FormData, key: string) {
  const value = form.get(key);
  return typeof value === "string" ? value.slice(0, 200) : "";
}
