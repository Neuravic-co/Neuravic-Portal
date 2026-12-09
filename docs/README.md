# Neuravic Portal: design documentation

This folder describes how the portal is designed and why. The root [README](../README.md) is the quick start; these
pages are the detail behind it.

| Document | Read it to learn about |
| --- | --- |
| [architecture.md](architecture.md) | The stack, folder layout, request flow, rendering model and key decisions |
| [design-system.md](design-system.md) | Colours, type, spacing, components, themes, motion and accessibility |
| [pages.md](pages.md) | Every route: purpose, who sees it, what it shows, and where its content comes from |
| [data-model.md](data-model.md) | SQLite tables, relations, migrations and how data is read and written |
| [auth-and-email.md](auth-and-email.md) | Sign-up, sign-in, email confirmation, password reset, sessions and rate limits |
| [roles-and-permissions.md](roles-and-permissions.md) | Admin, Manager and Member, and the permission matrix |
| [security.md](security.md) | Threat model, controls, headers, CSP and supply chain |
| [deployment.md](deployment.md) | Environment variables, Docker, reverse proxy, backups and CI/CD |
| [development.md](development.md) | Running locally, tests, conventions and how to extend the portal |
| [roadmap.md](roadmap.md) | Known limits and ideas for what to build next |

## The portal in one paragraph

The Neuravic Portal is the internal site for Neuravic staff. Everything sits behind an account. A signed-in person gets
an overview, their own HR records (PIMS), a tools catalogue, partner benefits, IT support with tickets, a calendar
with public holidays and leave requests, and the teams and org chart, in English or Arabic. It is a single Next.js app with one SQLite file for data,
designed to run as one small container.

## Principles

1. **Small and self-contained.** One process, one database file, no external services except optional SMTP.
2. **The server decides.** Every permission and validation runs on the server; the UI only hides what you cannot use.
3. **Same brand as the main site.** The palette comes from the public Neuravic site and is arranged as a working tool.
4. **Plain content in code.** Tools, holidays and quick fixes are typed lists in `lib/`, reviewed like any change.
5. **Secure by default.** Sign-up is closed in production until configured; secrets and data never enter git.
