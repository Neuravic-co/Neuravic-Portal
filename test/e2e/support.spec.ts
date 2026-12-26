import { expect, test } from "@playwright/test";
import { person, signIn } from "./support/account.ts";

// Needs the account auth.spec.ts creates.
test.beforeEach(async ({ page }) => {
  await signIn(page, person.email, person.password);
  await expect(page).toHaveURL(/\/overview$/);
});

test("a support ticket is sent and appears in the person's list", async ({ page }) => {
  await page.goto("/support/issues");
  await page.getByLabel("Subject").fill("VPN will not connect");
  await page.getByLabel("Details").fill("It times out after the login step.");
  await page.getByRole("button", { name: "Send ticket" }).click();
  await expect(page.getByText(/Ticket IT-\d+ sent/)).toBeVisible();
  await expect(page.getByText("VPN will not connect")).toBeVisible();
});

test("an empty ticket shows what is missing", async ({ page }) => {
  await page.goto("/support/issues");
  await page.getByRole("button", { name: "Send ticket" }).click();
  await expect(page.locator(".field-error, .notice--bad").first()).toBeVisible();
});
