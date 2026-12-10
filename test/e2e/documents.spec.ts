import { expect, test } from "@playwright/test";
import { person, signedInAs } from "./support/account.ts";

// Needs the account auth.spec.ts creates.
const TWO_MB = 2 * 1024 * 1024;

test("a certificate larger than 1 MB can be uploaded", async ({ page }) => {
  await signedInAs(page, person.email, person.password);
  await page.goto("/pims/civil-status");
  const file = Buffer.alloc(TWO_MB);
  file.write("%PDF-1.7");
  await page.locator('form:has(input[value="birth"]) input[type="file"]').setInputFiles({ name: "birth-certificate.pdf", mimeType: "application/pdf", buffer: file });
  await expect(page.getByText("birth-certificate.pdf")).toBeVisible();
});
