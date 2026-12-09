# Roadmap and known limits

These are ideas, not commitments, ordered roughly by value.

## Security and accounts

- Multi-factor authentication (TOTP or passkeys) and, later, single sign-on with the company identity provider.
- Admin screens: deactivate or delete an account, force a password reset, view and filter the audit log.
- Session list on PIMS ("signed in on 3 devices") with per-device sign-out.
- Self-host the brand font to drop Typekit from the CSP.

## Organisation

- Move people between entities and teams in the tree (drag and drop), and show team history.
- Reporting lines (manager of a person) alongside team membership.
- Profile photos.
- Import people from a CSV or the identity provider.

## Content

- Holidays for 2028 and beyond, and per-office working weeks (UAE and Egypt weekends differ).
- Tools catalogue edited in the portal by admins instead of in code, with "request a tool" and usage notes.
- Searchable knowledge base for IT fixes with per-article feedback.

## Platform

- Notifications (email digest of upcoming holidays or role changes).
- Export and restore tooling for the database; scheduled backups documented per platform.
- Optional PostgreSQL backend for multi-instance deployments (the current design assumes one SQLite file).
- Visual regression tests for both themes.

## Known limits today

See [security.md](security.md#known-limits). In short: single instance, no MFA, no admin audit view, no account
deactivation screen, and content lists are edited in code.
