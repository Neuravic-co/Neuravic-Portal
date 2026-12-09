import { expect, test } from "@playwright/test";
import { person, signIn } from "./support/account.ts";

// Needs the account auth.spec.ts creates, which is the admin.
test.describe.configure({ mode: "serial" });

test.beforeEach(async ({ page }) => {
  await signIn(page, person.email, person.password);
  await expect(page).toHaveURL(/\/overview$/);
});

test("an admin creates a team and it appears in the list", async ({ page }) => {
  await page.goto("/teams");
  const form = page.locator("form", { has: page.getByText("Create a team", { exact: true }) });
  await form.locator('input[name="name"]').fill("Reliability");
  await form.locator('button[type="submit"]').click();
  await expect(page.getByText("Reliability").first()).toBeVisible();
});

test("an admin adds a person and the directory finds them", async ({ page }) => {
  await page.goto("/teams");
  const form = page.locator("form", { has: page.getByText("Add a person", { exact: true }) });
  await form.locator('input[name="name"]').fill("Nadia Farouk");
  await form.locator('input[name="email"]').fill("nadia.farouk@neuravic.test");
  await form.locator('button[type="submit"]').click();
  await expect(form.getByText(/Nadia Farouk/)).toBeVisible(); // the action has finished
  await page.goto("/teams/people?q=nadia");
  await expect(page.getByText("Nadia Farouk").first()).toBeVisible();
});

test("a person from another company domain cannot be added", async ({ page }) => {
  await page.goto("/teams");
  const form = page.locator("form", { has: page.getByText("Add a person", { exact: true }) });
  await form.locator('input[name="name"]').fill("Outside Person");
  await form.locator('input[name="email"]').fill("outside@gmail.com");
  await form.locator('button[type="submit"]').click();
  await expect(form.locator(".field-error, .notice--bad").first()).toBeVisible();
  await page.goto("/teams/people?q=outside");
  await expect(page.getByText("Outside Person")).toHaveCount(0);
});
