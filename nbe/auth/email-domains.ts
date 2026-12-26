/** The company email domains from PORTAL_ALLOWED_EMAIL_DOMAINS (for example "neuravic.com"); empty means any domain. */
export function allowedEmailDomains() {
  return (process.env.PORTAL_ALLOWED_EMAIL_DOMAINS ?? "")
    .split(",")
    .map((domain) => domain.trim().toLowerCase())
    .filter(Boolean);
}

/** True when the address is on an allowed domain, or when no domains are configured. */
export function isCompanyEmail(email: string) {
  const allowed = allowedEmailDomains();
  return allowed.length === 0 || allowed.includes(email.split("@")[1]?.toLowerCase() ?? "");
}
