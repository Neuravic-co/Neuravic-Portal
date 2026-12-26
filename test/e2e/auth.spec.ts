import { expect, test } from "@playwright/test";
import { fillSignUp, person, signIn, signOut } from "./support/account.ts";
import { confirmEmail, MAILPIT, emailTo, linkIn } from "./support/mailpit.ts";

// The tests build on each other (the account made first is used later), so they run in order.
test.describe.configure({ mode: "serial" });

test("anonymous visitors are sent to the sign-in page", async ({ page }) => {
  await page.goto("/pims");
  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("heading", { name: "Sign in" })).toBeVisible();
});

test("sign-up shows a message for each problem and keeps what was typed", async ({ page }) => {
  await page.goto("/signup");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page.getByText("Enter your full name.")).toBeVisible();
  await expect(page.getByText("Enter a valid work email.")).toBeVisible();
  await expect(page.getByText("Choose a department.")).toBeVisible();

  await fillSignUp(page, { password: "password123456", confirm: "something-else-entirely" });
  await expect(page.getByText(/too common or easy to guess/)).toBeVisible();
  await expect(page.getByText("The passwords do not match.")).toBeVisible();
  await expect(page.getByLabel("Full name")).toHaveValue(person.name);
  await expect(page.getByLabel("Work email")).toHaveValue(person.email);
  await expect(page).toHaveURL(/\/signup$/);

  await fillSignUp(page, { password: "amira-secret-2026", confirm: "amira-secret-2026" });
  await expect(page.getByText("Do not use your name in your password.")).toBeVisible();
});

test("sign-up is limited to the company email domain", async ({ page }) => {
  await page.goto("/signup");
  await fillSignUp(page, { email: "amira@gmail.com" });
  await expect(page.getByText("Use your company email address.")).toBeVisible();
  await expect(page).toHaveURL(/\/signup$/);
});

test("a new person can sign up, lands on their profile, and is the admin", async ({ page, request }) => {
  await page.goto("/signup");
  await fillSignUp(page);

  if (MAILPIT) {
    // Nobody is signed in until the address is confirmed from the email.
    await expect(page).toHaveURL(/\/login\?notice=check-email$/);
    await expect(page.getByText(/Check your email/)).toBeVisible();
    await confirmEmail(page, request, person.email);
    await signIn(page, person.email, person.password);
    await expect(page).toHaveURL(/\/overview$/);
    await page.goto("/pims");
  } else {
    await expect(page).toHaveURL(/\/pims\?welcome=1$/);
    await expect(page.getByText("Welcome to the portal, Amira.")).toBeVisible();
  }
  await expect(page.getByRole("heading", { name: person.name })).toBeVisible();
  await expect(page.getByText("Admin", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("NV-0001").first()).toBeVisible();

  // The session cookie is HTTP-only, so scripts on the page cannot read it.
  const cookies = await page.context().cookies();
  const session = cookies.find((cookie) => cookie.name.endsWith("nv_session"));
  expect(session, "a session cookie is set").toBeDefined();
  expect(session!.httpOnly).toBe(true);
  expect(session!.sameSite).toBe("Lax");
  expect(await page.evaluate(() => document.cookie)).not.toContain("nv_session");
});

test("signing out ends the session", async ({ page }) => {
  await signIn(page, person.email, person.password);
  await expect(page).toHaveURL(/\/overview$/);
  await signOut(page);
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/pims");
  await expect(page).toHaveURL(/\/login$/);
});

test("sign-in rejects a wrong password without revealing which part was wrong", async ({ page }) => {
  await signIn(page, person.email, "not-the-right-password");
  await expect(page.locator(".notice--bad")).toHaveText("The email or password is not right.");
  await expect(page).toHaveURL(/\/login$/);

  await signIn(page, "nobody@neuravic.test", "not-the-right-password");
  await expect(page.locator(".notice--bad")).toHaveText("The email or password is not right.");
});

test("sign-in with the right details opens the overview, and the sign-in page is then skipped", async ({ page }) => {
  await signIn(page, person.email, person.password);
  await expect(page).toHaveURL(/\/overview$/);
  await expect(page.getByRole("heading", { name: /Good to see you, Amira/ })).toBeVisible();

  await page.goto("/login");
  await expect(page).toHaveURL(/\/overview$/);
  await page.goto("/signup");
  await expect(page).toHaveURL(/\/overview$/);
});

test("the same email cannot sign up twice", async ({ page, request }) => {
  await page.goto("/signup");
  await fillSignUp(page, { name: "Someone Else" });
  if (MAILPIT) {
    // The page cannot be used to find out who has an account: the answer is the same as for a new address,
    // and the real owner is told by email instead.
    await expect(page).toHaveURL(/\/login\?notice=check-email$/);
    await expect(page.getByText(/already exists/)).toHaveCount(0);
    expect(await emailTo(request, person.email, "You already have a Neuravic Portal account")).toContain("/forgot-password");
  } else {
    await expect(page.getByText("An account with this email already exists. Sign in instead.")).toBeVisible();
    await expect(page).toHaveURL(/\/signup$/);
  }
});

test("repeated wrong passwords are throttled", async ({ page }) => {
  const target = `throttle.${Date.now()}@neuravic.test`;
  for (let attempt = 0; attempt < 5; attempt++) {
    await signIn(page, target, "wrong-password-attempt");
    await expect(page.locator(".notice--bad")).toHaveText("The email or password is not right.");
  }
  await signIn(page, target, "wrong-password-attempt");
  await expect(page.locator(".notice--bad")).toHaveText(/Too many attempts/);
});

test("the theme choice survives a reload with no flash", async ({ page }) => {
  await signIn(page, person.email, person.password);
  await page.getByRole("button", { name: "Account" }).click();
  await page.getByRole("button", { name: "Dark" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
});

test("a reset or confirmation link that is not real is refused", async ({ page }) => {
  await page.context().clearCookies();
  await page.goto("/reset-password?token=not-a-real-token");
  await expect(page.getByText("This link is invalid or has expired.")).toBeVisible();
  await expect(page.getByLabel("New password")).toHaveCount(0);
  await page.goto("/verify-email?token=not-a-real-token");
  await expect(page.getByText("This link is invalid or has expired.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Confirm email" })).toHaveCount(0);
});

test("without a mail server, password reset says it is not set up", async ({ page }) => {
  test.skip(Boolean(MAILPIT), "only applies when mail is off");
  await page.context().clearCookies();
  await page.goto("/forgot-password");
  await page.getByLabel("Work email").fill(person.email);
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.locator(".notice--bad")).toContainText("not set up");
});

test("an account must confirm its email before it can sign in", async ({ page, request }) => {
  test.skip(!MAILPIT, "needs the Mailpit test mail server");
  await page.context().clearCookies();
  const newcomer = { name: "Karim Nasser", email: `karim.${Date.now()}@neuravic.test` };
  await page.goto("/signup");
  await fillSignUp(page, { ...newcomer, password: "copper-meadow-lantern-83", confirm: "copper-meadow-lantern-83" });
  await expect(page).toHaveURL(/\/login\?notice=check-email$/);

  // The right password is still refused until the address is confirmed.
  await signIn(page, newcomer.email, "copper-meadow-lantern-83");
  await expect(page.locator(".notice--bad")).toContainText("Confirm your email address first");
  await expect(page).toHaveURL(/\/login$/);

  await confirmEmail(page, request, newcomer.email);
  await signIn(page, newcomer.email, "copper-meadow-lantern-83");
  await expect(page).toHaveURL(/\/overview$/);
  await signOut(page);
});

test("forgot password sends one single-use link, and asking about an unknown address gives the same answer", async ({ page, request }) => {
  test.skip(!MAILPIT, "needs the Mailpit test mail server");
  await page.context().clearCookies();
  // An account of its own: the later specs sign in as `person`, so that password must not change.
  const forgetful = { name: "Farida Nabil", email: `farida.${Date.now()}@neuravic.test`, password: "copper-meadow-lantern-64" };
  await page.goto("/signup");
  await fillSignUp(page, { ...forgetful, confirm: forgetful.password });
  await expect(page).toHaveURL(/\/login\?notice=check-email$/);
  await confirmEmail(page, request, forgetful.email);
  const SENT = /If an account exists for that address, we have emailed it a link/;

  await page.goto("/forgot-password");
  await page.getByLabel("Work email").fill("nobody.at.all@neuravic.test");
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText(SENT)).toBeVisible();

  await page.goto("/forgot-password");
  await page.getByLabel("Work email").fill(forgetful.email);
  await page.getByRole("button", { name: "Send reset link" }).click();
  await expect(page.getByText(SENT)).toBeVisible();

  const link = linkIn(await emailTo(request, forgetful.email, "Reset your Neuravic Portal password"), "/reset-password");
  await page.goto(link);
  const next = "harbour-lantern-violet-52";
  await page.getByLabel("New password", { exact: true }).fill("password123456");
  await page.getByLabel("Confirm new password").fill("password123456");
  await page.getByRole("button", { name: "Set new password" }).click();
  await expect(page.getByText(/too common or easy to guess/)).toBeVisible();

  // A refused password does not use the link up.
  await page.getByLabel("New password", { exact: true }).fill(next);
  await page.getByLabel("Confirm new password").fill(next);
  await page.getByRole("button", { name: "Set new password" }).click();
  await expect(page).toHaveURL(/\/login\?notice=password-reset$/);

  await signIn(page, forgetful.email, forgetful.password);
  await expect(page.locator(".notice--bad")).toHaveText("The email or password is not right.");
  await signIn(page, forgetful.email, next);
  await expect(page).toHaveURL(/\/overview$/);
  await signOut(page);
  await expect(page).toHaveURL(/\/login$/);

  // The same link cannot be used again.
  await page.goto(link);
  await expect(page.getByText("This link is invalid or has expired.")).toBeVisible();
});
