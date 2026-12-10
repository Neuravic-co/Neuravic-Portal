# Security

For reporting a vulnerability see the root [.github/SECURITY.md](../.github/SECURITY.md). This page explains the design.

## What is protected

Staff names, work emails, job details, uploaded certificates and password hashes in the database, plus the ability to
change roles and teams. The portal is internal; it is not meant to be indexed (`robots: noindex`) or embedded.

## Threats and controls

| Threat | Control |
| --- | --- |
| Password guessing | scrypt (N=2^16); per-caller (5), per-account (30) and global limits in the database; password policy against common and patterned passwords |
| Account enumeration | Identical responses for sign-up, resend and reset; decoy hash so unknown emails take the same time at sign-in |
| Account lock-out by a stranger | The tight limit is keyed by caller and account; a reset clears the account lock; callers without a trusted proxy are fingerprinted so one cannot burn another's allowance |
| Stolen database | Only salted scrypt hashes, SHA-256 of session and email tokens; file `0600`, folder `0700`; `secure_delete=ON` |
| Session theft or fixation | Random 256-bit token, HTTP-only, SameSite=Lax, Secure `__Host-` cookie in production, 14-day expiry, server-side revocation, other sessions ended on password change |
| XSS | Nonce-based CSP with `strict-dynamic`, `object-src 'none'`, React escaping, no `dangerouslySetInnerHTML` of user data |
| CSRF | SameSite=Lax cookie and Next.js Server Action origin checks; mutations are POST only |
| Clickjacking | `X-Frame-Options: DENY` and `frame-ancestors 'none'` |
| SQL injection | Every query uses bound parameters; no string-built SQL from input |
| Privilege escalation | Every Server Action re-checks the role; at least one admin always remains; first admin only when no admin exists, inside a transaction |
| Open sign-up on a fresh deployment | Closed in production until a domain list or `PORTAL_ALLOW_OPEN_SIGNUP=true` is set |
| Forged domain ownership | Confirmation email required for allowed domains in production |
| Email token abuse | Single use, 1 h (reset) or 24 h (verify), one live token per purpose, links from `PORTAL_BASE_URL`, confirmation is a button press so scanners cannot consume it |
| Mail flooding | Per-caller, global and per-address limits on email requests |
| Header injection | Line breaks stripped from subjects |
| Rate-limit table growth | Swept every 500 inserts or 15 minutes and capped at 50,000 rows |
| Caching of personal data | `Cache-Control: private, no-store` on pages; only `/assets` is cacheable |
| Supply chain | Actions and base images pinned by digest; Dependabot; `npm audit`; CodeQL; TruffleHog on history; Trivy on the repo; build provenance attestation on published images |
| Secrets in git | `.env*`, keys, database dumps and logs are git-ignored and docker-ignored |

## HTTP headers

Set in [`nfe/next.config.ts`](../nfe/next.config.ts):

| Header | Value |
| --- | --- |
| Strict-Transport-Security | `max-age=63072000; includeSubDomains` |
| X-Frame-Options | `DENY` |
| X-Content-Type-Options | `nosniff` |
| Referrer-Policy | `strict-origin-when-cross-origin` |
| Permissions-Policy | camera, microphone, geolocation, payment, usb and interest-cohort all denied |
| Cross-Origin-Opener-Policy / Resource-Policy | `same-origin` |
| X-Permitted-Cross-Domain-Policies | `none` |
| X-DNS-Prefetch-Control | `off` |
| `X-Powered-By` | Removed |

## Content Security Policy

Built per request in [`nfe/proxy.ts`](../nfe/proxy.ts) with a fresh nonce:

```
default-src 'self'
script-src 'self' 'nonce-…' 'strict-dynamic'          (+ 'unsafe-eval' in development only)
style-src 'self' 'unsafe-inline'
font-src 'self'
img-src 'self' data: blob:
connect-src 'self'
object-src 'none'
base-uri 'self'
form-action 'self'
frame-ancestors 'none'
```

`style-src` allows inline styles because the progress bar sets a style attribute, which cannot carry a nonce.
Static files and prefetches skip the proxy. `scripts/smoke.mjs` asserts the nonce, key directives and absence of
`unsafe-eval` in production.

## Container hardening

Multi-stage build, non-root user, `read_only: true` root filesystem with tmpfs for
`/tmp` and the Next cache, `cap_drop: [ALL]`, `no-new-privileges`, port bound to `127.0.0.1`, health check on
`/api/health`.

## Known limits

- **Shared database server.** The portal's schema keeps its tables apart from the website's, but if both apps connect
  with the same database user, either one could read the other's data. Give each its own user to prevent that.
- **No multi-factor authentication or SSO yet.** See [roadmap.md](roadmap.md).
- **No account deletion.** Admins can block an account (which ends its sessions) but not delete it.
- **Backups depend on the database host.** The portal makes none of its own. See [deployment.md](deployment.md#backups).
- **Fingerprint callers are coarse.** Without a trusted proxy, many people on the same browser and language share the tight limit; per-account and global limits still apply.

## Operating guidance

1. Put HTTPS in front (the cookie is Secure-only in production) and set `PORTAL_TRUST_PROXY=true` only if the proxy overwrites `X-Forwarded-For`.
2. Set `PORTAL_ALLOWED_EMAIL_DOMAINS`, `PORTAL_BASE_URL` and SMTP (with `SMTP_REQUIRE_TLS=true`) before opening sign-up.
3. Sign up the intended admin first.
4. Check how far back your database host can restore, and treat any export as a secret.
5. Review the audit log (Admin › Audit log) for repeated `signin.failed` or `signin.blocked`.
6. Merge Dependabot updates and keep CI green.
