# Roadmap and known limits

These are ideas, not commitments, ordered roughly by value.

## Security and accounts

- Multi-factor authentication (TOTP or passkeys) and, later, single sign-on with the company identity provider.
- Delete an account (blocking, forced password resets and the audit log are done; see Admin).
- Change a person's role from the Admin screen.
- Session list on PIMS ("signed in on 3 devices") with per-device sign-out.

## Organisation

- Save org chart layouts, move people by dragging them in the chart, and show team history.
- Reporting lines (manager of a person) alongside team membership.
- Profile photos.
- Import people from a CSV or the identity provider.

## Content

- Holidays for 2028 and beyond, and per-office working weeks (UAE and Egypt weekends differ).
- "Request a tool" and usage notes in the tools catalogue.
- Searchable knowledge base for IT fixes with per-article feedback.

## Platform

- Notifications (email digest of upcoming holidays or role changes).
- Include uploaded files in backups, and push backups to object storage.
- Optional PostgreSQL backend for multi-instance deployments (the current design assumes one SQLite file).
- Visual regression tests for both themes.

## Known limits today

See [security.md](security.md#known-limits). In short: single instance, no MFA, no account deletion, backups on
the same disk unless copied away, and content lists are edited in code.
