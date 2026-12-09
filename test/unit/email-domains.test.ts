import assert from "node:assert/strict";
import { afterEach, test } from "node:test";
import { allowedEmailDomains, isCompanyEmail } from "../../nbe/auth/email-domains.ts";

const original = process.env.PORTAL_ALLOWED_EMAIL_DOMAINS;
afterEach(() => {
  if (original === undefined) delete process.env.PORTAL_ALLOWED_EMAIL_DOMAINS;
  else process.env.PORTAL_ALLOWED_EMAIL_DOMAINS = original;
});

test("with no domains set, any address is allowed", () => {
  delete process.env.PORTAL_ALLOWED_EMAIL_DOMAINS;
  assert.deepEqual(allowedEmailDomains(), []);
  assert.equal(isCompanyEmail("anyone@gmail.com"), true);
});

test("only the listed domains are allowed, ignoring case and spaces", () => {
  process.env.PORTAL_ALLOWED_EMAIL_DOMAINS = " Neuravic.com , nurex.com ";
  assert.deepEqual(allowedEmailDomains(), ["neuravic.com", "nurex.com"]);
  assert.equal(isCompanyEmail("amira@neuravic.com"), true);
  assert.equal(isCompanyEmail("AMIRA@NURAVIC.COM"), false);
  assert.equal(isCompanyEmail("amira@NEURAVIC.com"), true);
  assert.equal(isCompanyEmail("amira@gmail.com"), false);
  assert.equal(isCompanyEmail("amira@evil.neuravic.com.example"), false);
  assert.equal(isCompanyEmail("no-at-sign"), false);
});
