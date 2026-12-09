import { expect, test } from "@playwright/test";
import { person, signIn } from "./support/account.ts";

// Every signed-in page opens for an admin without an error. Needs the account auth.spec.ts creates.
const PAGES = [
  "/overview",
  "/pims",
  "/pims/contract",
  "/pims/equipment",
  "/pims/civil-status",
  "/pims/insurance",
  "/tools",
  "/tools/new",
  "/benefits",
  "/support",
  "/support/issues",
  "/support/toolkit",
  "/support/mobile",
  "/calendar",
  "/calendar/leaves",
  "/calendar/sick-leave",
  "/teams",
  "/teams/chart",
  "/teams/people",
  "/admin/people",
  "/admin/audit",
  "/admin/backups",
];

test.beforeEach(async ({ page }) => {
  await signIn(page, person.email, person.password);
  await expect(page).toHaveURL(/\/overview$/);
});

for (const path of PAGES) {
  test(`${path} opens with a heading and no error`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await expect(page.locator("h1, h2").first()).toBeVisible();
    await expect(page.getByText(/Application error|This page could not be found/)).toHaveCount(0);
  });
}

test("the main navigation moves between sections", async ({ page }) => {
  await page.getByRole("link", { name: "Teams", exact: true }).first().click();
  await expect(page).toHaveURL(/\/teams$/);
  await page.getByRole("link", { name: "Calendar", exact: true }).first().click();
  await expect(page).toHaveURL(/\/calendar$/);
});

test("switching to Arabic makes the page right to left, and back to English undoes it", async ({ page }) => {
  await page.getByRole("button", { name: "Account" }).click();
  await page.getByRole("button", { name: "العربية" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await expect(page.locator("html")).toHaveAttribute("lang", "ar");
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
});

test("a page that does not exist shows the branded not-found page", async ({ page }) => {
  const response = await page.goto("/no-such-page");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "We could not find that page" })).toBeVisible();
  await page.getByRole("link", { name: "Go to the overview" }).click();
  await expect(page).toHaveURL(/\/overview$/);
});

test("the not-found page speaks Arabic when Arabic is chosen", async ({ page }) => {
  await page.getByRole("button", { name: "Account" }).click();
  await page.getByRole("button", { name: "العربية" }).click();
  await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
  await page.goto("/no-such-page");
  await expect(page.getByRole("heading", { name: "تعذّر العثور على هذه الصفحة" })).toBeVisible();
});
