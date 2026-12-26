import { expect, test } from "@playwright/test";
import { person, signIn } from "./support/account.ts";

// Needs the account auth.spec.ts creates. Amira is the admin, so her own leave is approved straight away.
test.describe.configure({ mode: "serial" });

test.beforeEach(async ({ page }) => {
  await signIn(page, person.email, person.password);
  await expect(page).toHaveURL(/\/overview$/);
});

test("the holiday calendar shows the year's holidays and can be filtered by office", async ({ page }) => {
  await page.goto("/calendar?month=12&region=UAE");
  await expect(page.getByText("National Day").first()).toBeVisible();
  await expect(page).toHaveURL(/month=12/);
});

test("a leave request previews its days, is sent, and can be cancelled", async ({ page }) => {
  await page.goto("/calendar/leaves");
  await page.getByLabel("Start date").fill("2027-02-01"); // a Monday with no holiday
  await page.getByLabel("Working days").fill("3");
  await expect(page.locator(".callout")).toBeVisible();
  await page.getByRole("button", { name: "Request time off" }).click();

  await expect(page).toHaveURL(/\/calendar\/leaves\?sent=annual$/);
  await expect(page.getByText("Annual leave request sent.")).toBeVisible();
  await expect(page.getByText("Approved", { exact: true }).first()).toBeVisible();

  await page.getByRole("button", { name: "Cancel" }).first().click();
  await expect(page.getByText("Approved", { exact: true })).toHaveCount(0);
});

test("a leave that starts on a weekend cannot be sent", async ({ page }) => {
  await page.goto("/calendar/leaves");
  await page.getByLabel("Start date").fill("2027-02-06"); // a Saturday
  await expect(page.locator(".callout")).toHaveCount(0);
  await expect(page.getByText("This is a weekend.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Request time off" })).toBeDisabled();
});
