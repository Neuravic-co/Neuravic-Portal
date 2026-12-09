import { expect, type Page } from "@playwright/test";

/** The first account every browser test signs up with, so it is the admin. auth.spec.ts creates it; later specs sign in. */
export const person = {
  name: "Amira Hassan",
  email: "amira.hassan@neuravic.test",
  title: "Platform Engineer",
  password: "violet-lantern-harbour-47",
};

export async function fillSignUp(page: Page, overrides: Partial<typeof person & { confirm: string }> = {}) {
  const data = { ...person, confirm: person.password, ...overrides };
  await page.getByLabel("Full name").fill(data.name);
  await page.getByLabel("Work email").fill(data.email);
  await page.getByLabel("Job title").fill(data.title);
  await page.getByLabel("Department").selectOption("Engineering");
  await page.getByLabel("Office").selectOption("cairo");
  await page.getByLabel("Password", { exact: true }).fill(data.password);
  await page.getByLabel("Confirm password").fill(data.confirm);
  await page.getByRole("button", { name: "Create account" }).click();
}

export async function signIn(page: Page, email: string, password: string) {
  await page.goto("/login");
  await page.getByLabel("Work email").fill(email);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

/** Signs in with details that are right, and waits until the overview has opened. */
export async function signedInAs(page: Page, email: string, password: string) {
  await signIn(page, email, password);
  await expect(page).toHaveURL(/\/overview$/);
}

/** Opens the account menu in the header and signs out. */
export async function signOut(page: Page) {
  await page.getByRole("button", { name: "Account" }).click();
  await page.getByRole("button", { name: "Sign out" }).click();
}
