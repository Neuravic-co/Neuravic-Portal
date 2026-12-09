import { expect, type APIRequestContext, type Page } from "@playwright/test";

/**
 * When MAILPIT_URL is set (CI starts a Mailpit test mail server and points the portal's SMTP settings at it), sign-up
 * needs a confirmation email, and the tests read that email from Mailpit's API. Without it the portal has no mail
 * server, accounts are trusted on sign-up, and the mail-only tests are skipped.
 */
export const MAILPIT = process.env.MAILPIT_URL?.replace(/\/+$/, "");

/** The text of the newest email to `to` whose subject contains `subject`. Waits for it to arrive. */
export async function emailTo(request: APIRequestContext, to: string, subject: string) {
  for (let attempt = 0; attempt < 30; attempt++) {
    const list = await request.get(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`);
    const { messages = [] } = (await list.json()) as { messages?: { ID: string; Subject: string }[] };
    const found = messages.find((message) => message.Subject.includes(subject));
    if (found) return ((await (await request.get(`${MAILPIT}/api/v1/message/${found.ID}`)).json()) as { Text: string }).Text;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`No email "${subject}" arrived for ${to}`);
}

export function linkIn(text: string, path: string) {
  const match = text.match(new RegExp(`https?://\\S+${path}\\?token=[\\w-]+`));
  expect(match, `a ${path} link in the email`).not.toBeNull();
  return match![0];
}

/** Opens the link in the confirmation email and presses the button. */
export async function confirmEmail(page: Page, request: APIRequestContext, email: string) {
  const link = linkIn(await emailTo(request, email, "Confirm your Neuravic Portal email"), "/verify-email");
  await page.goto(link);
  await page.getByRole("button", { name: "Confirm email" }).click();
  await expect(page).toHaveURL(/\/login\?notice=verified$/);
}
