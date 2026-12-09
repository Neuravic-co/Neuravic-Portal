import { expect, test } from "@playwright/test";
import { fillSignUp, person, signedInAs, signIn } from "./support/account.ts";
import { confirmEmail, MAILPIT } from "./support/mailpit.ts";

// Amira (the admin) is created by auth.spec.ts. Mona is an ordinary member made here.
test.describe.configure({ mode: "serial" });

const mona = { name: "Mona Member", email: "mona.member@neuravic.test", password: "copper-meadow-lantern-52" };
const row = (page: import("@playwright/test").Page) => page.locator(`[data-account="${mona.email}"]`);

test("a member can sign up, but the Admin section stays hidden and answers not found", async ({ page, request }) => {
  await page.goto("/signup");
  await fillSignUp(page, { ...mona, confirm: mona.password });
  if (MAILPIT) {
    await confirmEmail(page, request, mona.email);
    await signIn(page, mona.email, mona.password);
  } else {
    await expect(page).toHaveURL(/\/pims\?welcome=1$/); // signed in, and the sign-up has finished
  }
  await page.goto("/overview");
  await expect(page.getByRole("link", { name: "Admin", exact: true })).toHaveCount(0);
  for (const path of ["/admin/people", "/admin/audit", "/admin/backups"]) {
    expect((await page.goto(path))?.status(), path).toBe(404);
    await expect(page.getByRole("heading", { name: "We could not find that page" }), path).toBeVisible();
    await expect(page.locator("[data-account], [data-action], [data-backup]")).toHaveCount(0);
  }
  expect((await page.request.get("/api/admin/backups/portal-2027-01-04T10-00-01-000Z.db")).status()).toBe(404);
});

test("an admin sees the Admin section and everyone's accounts", async ({ page }) => {
  await signedInAs(page, person.email, person.password);
  await expect(page.getByRole("link", { name: "Admin", exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Admin", exact: true }).click();
  await expect(page).toHaveURL(/\/admin\/people$/);
  await expect(page.locator(`[data-account="${person.email}"]`)).toBeVisible();
  await expect(row(page)).toBeVisible();
  await page.getByPlaceholder("Name or email").fill("mona");
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page.locator("[data-account]")).toHaveCount(1);
});

test("blocking an account stops its sign-in, and unblocking restores it", async ({ page, browser }) => {
  await signedInAs(page, person.email, person.password);
  await page.goto("/admin/people");
  await row(page).getByRole("button", { name: "Block", exact: true }).click();
  await expect(page.getByText("Mona Member is blocked and signed out.")).toBeVisible();
  await expect(row(page).getByText("Blocked", { exact: true })).toBeVisible();

  const other = await browser.newPage();
  await signIn(other, mona.email, mona.password);
  await expect(other.locator(".notice--bad")).toHaveText(/Your account is blocked/);
  await other.close();

  await row(page).getByRole("button", { name: "Unblock" }).click();
  await expect(page.getByText("Mona Member can sign in again.")).toBeVisible();
  const again = await browser.newPage();
  await signIn(again, mona.email, mona.password);
  await expect(again).toHaveURL(/\/overview$/);
  await again.close();
});

test("an admin cannot block or reset their own account", async ({ page }) => {
  await signedInAs(page, person.email, person.password);
  await page.goto("/admin/people");
  const own = page.locator(`[data-account="${person.email}"]`);
  await expect(own.getByRole("button", { name: "Block", exact: true })).toHaveCount(0);
  await expect(own.getByRole("button", { name: "Force password reset" })).toHaveCount(0);
});

test("forcing a password reset says so plainly when email is not set up", async ({ page }) => {
  test.skip(Boolean(MAILPIT), "needs a portal without a mail server");
  await signedInAs(page, person.email, person.password);
  await page.goto("/admin/people");
  await row(page).getByRole("button", { name: "Force password reset" }).click();
  await expect(page.getByText(/Email is not set up, so Mona Member could not be sent a reset link/)).toBeVisible();
});

test("the audit log shows what the admin did and can be filtered", async ({ page }) => {
  await signedInAs(page, person.email, person.password);
  await page.goto("/admin/audit");
  await expect(page.locator('[data-action="account.blocked"]').first()).toBeVisible();
  await expect(page.locator('[data-action="signin.success"]').first()).toBeVisible();

  await page.getByLabel("Event").selectOption({ label: "Account blocked" });
  await page.getByRole("button", { name: "Apply" }).click();
  await expect(page).toHaveURL(/action=account\.blocked/);
  await expect(page.locator("[data-action]")).not.toHaveCount(0);
  await expect(page.locator('[data-action]:not([data-action="account.blocked"])')).toHaveCount(0);

  await page.goto("/admin/audit?q=no-such-text-anywhere");
  await expect(page.getByText("No events match.")).toBeVisible();
});

test("an admin can make a backup, download it, and nobody else can", async ({ page, playwright, baseURL }) => {
  await signedInAs(page, person.email, person.password);
  await page.goto("/admin/backups");
  await page.getByRole("button", { name: "Back up now" }).click();
  await expect(page.getByText("Backup made.")).toBeVisible();
  const backup = page.locator("[data-backup]").first();
  await expect(backup).toBeVisible();

  const href = await backup.getByRole("link", { name: "Download" }).getAttribute("href");
  const download = await page.request.get(href!);
  expect(download.status()).toBe(200);
  expect(download.headers()["content-disposition"]).toContain("attachment");
  expect((await download.body()).subarray(0, 15).toString()).toBe("SQLite format 3");

  const anonymous = await playwright.request.newContext({ baseURL });
  expect((await anonymous.get(href!)).status()).toBe(404);
  await anonymous.dispose();
});
