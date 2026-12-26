import { expect, test } from "@playwright/test";
import { fillSignUp, person, signedInAs } from "./support/account.ts";
import { confirmEmail, MAILPIT } from "./support/mailpit.ts";

// Amira (the admin) is created by auth.spec.ts; Noor is an ordinary member made here.
test.describe.configure({ mode: "serial" });

const noor = { name: "Noor Member", email: "noor.member@neuravic.test", password: "copper-meadow-lantern-53" };

test("an admin can edit civil status and insurance beneficiaries", async ({ page }) => {
  await signedInAs(page, person.email, person.password);
  await page.goto("/pims/civil-status");
  await expect(page.getByRole("button", { name: "Add child" })).toBeVisible();
  await page.goto("/pims/insurance");
  await expect(page.getByRole("button", { name: "Add beneficiary" })).toBeVisible();
});

test("a member can view the records but not edit them", async ({ page, request }) => {
  await page.goto("/signup");
  await fillSignUp(page, { ...noor, confirm: noor.password });
  if (MAILPIT) {
    await confirmEmail(page, request, noor.email);
    await signedInAs(page, noor.email, noor.password);
  } else {
    await expect(page).toHaveURL(/\/pims\?welcome=1$/);
  }
  for (const path of ["/pims/contract", "/pims/equipment", "/pims/civil-status", "/pims/insurance"]) {
    expect((await page.goto(path))?.status(), path).toBe(200);
  }
  await page.goto("/pims/contract");
  await expect(page.getByText("Contract ID")).toBeVisible();
  await page.goto("/pims/civil-status");
  await expect(page.locator("select[name=status]")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Add child" })).toHaveCount(0);
  await expect(page.locator("input[type=file]")).toHaveCount(0);
  await expect(page.getByText("Only admins can edit these records")).toBeVisible();
  await page.goto("/pims/insurance");
  await expect(page.getByRole("button", { name: "Add beneficiary" })).toHaveCount(0);
  await expect(page.getByText("Only admins can edit these records")).toBeVisible();
});
