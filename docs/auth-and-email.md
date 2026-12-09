# Authentication and email

Code: [`actions/auth.ts`](../actions/auth.ts), [`actions/email.ts`](../actions/email.ts),
[`lib/auth/session.ts`](../lib/auth/session.ts), [`lib/auth/email-tokens.ts`](../lib/auth/email-tokens.ts), [`lib/email/mail.ts`](../lib/email/mail.ts),
[`lib/auth/password-hash.ts`](../lib/auth/password-hash.ts), [`lib/auth/password-policy.ts`](../lib/auth/password-policy.ts),
[`lib/auth/rate-limit.ts`](../lib/auth/rate-limit.ts), [`lib/auth/client-key.ts`](../lib/auth/client-key.ts).

## Modes

Email is **on** when `SMTP_HOST` is set (and `PORTAL_BASE_URL` is known; in development it defaults to
`http://localhost:5174`).

| | Email on | Email off |
| --- | --- | --- |
| New account | Must confirm by link before signing in | Signed in immediately |
| Existing address at sign-up | Same answer as a new address; the owner gets a notice email | "An account with this email already exists" |
| Forgot password | Emails a one-hour link | Not available; an admin must help |
| Production sign-up from allowed domain | Open | Closed, unless `PORTAL_ALLOW_UNVERIFIED_EMAIL=true` |

## Who may sign up

`signupPolicy()` in `auth.ts`:

1. If `PORTAL_ALLOWED_EMAIL_DOMAINS` is set, the address must be on one of the listed domains. In production without
   email (and without `PORTAL_ALLOW_UNVERIFIED_EMAIL=true`) this is refused, because a domain only proves anything if
   the person owns the mailbox.
2. If no domains are set, sign-up is open in development and **closed in production** unless
   `PORTAL_ALLOW_OPEN_SIGNUP=true`. This stops the first stranger to find a fresh deployment from becoming admin.

## Sign-up flow

```mermaid
sequenceDiagram
  actor U as Person
  participant S as signUp action
  participant D as SQLite
  participant M as SMTP
  U->>S: name, email, job, department, office, password
  S->>S: validate fields, policy, password rules
  S->>S: rate limit (10 per caller, 300 total / 15 min)
  S->>S: hash password (scrypt)
  alt address exists
    S->>M: "someone tried to register you" (max 3 / 15 min)
    S-->>U: redirect /login?notice=check-email
  else new
    S->>D: transaction: insert user, set NV-id, first account becomes admin
    S->>D: audit signup (and signup.admin)
    alt email on
      S->>D: create verify token (SHA-256 stored)
      S->>M: confirmation link
      S-->>U: redirect /login?notice=check-email
    else email off
      S->>D: start session
      S-->>U: redirect /pims?welcome=1
    end
  end
```

The password is hashed **before** checking whether the email exists, so known and new addresses take about the same time.

## Email confirmation

The link opens `/verify-email?token=…`. The page shows a button; pressing it runs `verifyEmail`, which consumes the
token. A plain GET never changes state, so link scanners in mail systems cannot use the token up. Tokens last 24 hours
and are single use. `/resend-verification` sends a new one (the older one is deleted).

## Sign-in flow

1. Validate input shape.
2. Two rate limits are checked: 5 per caller and account, and 30 per account across all callers. A block is audited
   once per window per email.
3. Look up the user and verify the password. If the email is unknown, a fixed **decoy hash** is checked instead, so
   timing does not reveal which emails exist.
4. A wrong password is audited (only for real accounts). The message is always "The email or password is not right."
5. On success the counters are cleared and an older hash is upgraded to today's scrypt cost.
6. If the email is not confirmed, sign-in is refused with a pointer to the resend page.
7. If the account is blocked (`account_status = 'blocked'`), sign-in is refused and audited. Only someone who already
   knows the password gets this answer.
8. Otherwise a session starts, `signin.success` is audited and the person lands on `/overview`.

## Password reset

```mermaid
sequenceDiagram
  actor U as Person
  participant R as requestReset
  participant P as resetPassword
  participant M as SMTP
  U->>R: email
  R-->>U: always "If an account exists… we have emailed it a link"
  R->>M: reset link (1 hour, single use) if the account exists
  U->>P: new password + token
  P->>P: check token (not used up yet), password policy
  P->>P: consume token (only now, so a typo does not waste it)
  P->>P: update hash, delete ALL sessions, clear account lock
  P-->>U: redirect /login?notice=password-reset
```

Using a reset link also confirms the email address, signs the account out everywhere and lifts the account
rate-limit lock.

## Sessions

- 256-bit random token (`randomBytes(32)`, base64url) in an HTTP-only cookie; **only its SHA-256 is stored**.
- Cookie: `nv_session` in development, `__Host-nv_session` in production (the prefix forces Secure, path `/`, no
  Domain). `SameSite=Lax`, 14-day expiry.
- `currentUser()` is wrapped in React `cache()` so it queries once per request. `requireUser()` redirects to `/login`.
- Changing a password calls `endOtherSessions()`; a reset deletes every session for the account.

## Passwords

- **Hash**: scrypt, N=2^16, r=8, p=2 (about 64 MB per hash), 16-byte random salt, NFKC-normalised input. The format is
  `scrypt$N$r$p$salt$key`, so the cost can rise later; older or cheaper hashes (including the legacy
  `scrypt$salt$key` form) are upgraded at the next sign-in. Parameters read back from the database are capped
  (about 256 MB per hash) so a corrupted row cannot exhaust memory.
- **Policy** (`password-policy.ts`): at least 10 characters; not a common password (also checked with trailing
  digits and symbols stripped); not a pattern (two or fewer distinct characters, keyboard rows, alphabet or digit
  runs); must not contain the email's local part (3+ characters) or any name part of 4+ characters.

## Rate limiting and caller identity

Counters live in the `rate_limits` table, so they survive restarts. The "caller" part of a key comes from
`clientKey()`:

- With `PORTAL_TRUST_PROXY=true`, the last `X-Forwarded-For` entry (the one your own proxy appended), else `X-Real-IP`.
- Otherwise a fingerprint of `User-Agent` and `Accept-Language`, so one browser cannot use up everyone's allowance.
  Forging those headers only dodges the tight per-caller limit; per-account and global limits still hold.

Only set `PORTAL_TRUST_PROXY` behind a proxy that overwrites `X-Forwarded-For`.

## Email content

Plain text only, three templates in `lib/email/mail.ts`: confirm your address, reset your password, and "someone tried to
register this address". Links are built from `PORTAL_BASE_URL`, never from request headers. Subjects have line breaks
removed to block header injection. `sendMail` returns false and logs on failure instead of throwing, so a mail outage
cannot break sign-up. Timeouts: 10 s connect, 10 s greeting, 20 s socket.

For development run Mailpit (`docker compose -f docker-compose.dev.yml up -d`), set `SMTP_HOST=127.0.0.1
SMTP_PORT=1025`, and read mail at <http://localhost:8025>. For production use a provider (Resend, Postmark, Amazon
SES) with `SMTP_REQUIRE_TLS=true`.

## Information the portal never leaks

- Whether an email has an account (sign-up, resend and reset answer identically; sign-in uses one message and a decoy hash).
- Tokens or hashes in logs, audit detail or URLs beyond the one-time link itself.
