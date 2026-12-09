# Pages

Navigation is defined once in [`lib/nav.ts`](../lib/nav.ts) and feeds the sidebar, the overview tiles and the command
palette. Add a module there and it appears in all three.

## Public (no account)

| Route | File | Purpose |
| --- | --- | --- |
| `/login` | `app/(auth)/login` | Sign in. Shows notices after sign-up, confirmation or reset (`?notice=`). Signed-in users are redirected to `/`. |
| `/signup` | `app/(auth)/signup` | Create an account: name, work email, job title, department, office, password with confirmation and a policy hint. |
| `/verify-email` | `app/(auth)/verify-email` | Landing page for the confirmation link. Confirming is a button press, not a link visit, so mail scanners cannot use the token up. |
| `/resend-verification` | `app/(auth)/resend-verification` | Ask for a new confirmation email. |
| `/forgot-password` | `app/(auth)/forgot-password` | Ask for a password reset link. |
| `/reset-password` | `app/(auth)/reset-password` | Choose a new password from a reset link. |
| `/api/health` | `app/api/health/route.ts` | `{"status":"ok"}` when the database can be read; never cached. |

## Signed in

| Route | Purpose | Content source |
| --- | --- | --- |
| `/` Overview | Welcome hero, shortcut tiles and the next public holidays | `lib/nav.ts`, `lib/holidays.ts`, the user row |
| `/pims` | The person's own information: edit details, change password, see role and teams | `users`, `team_members` |
| `/team` | Team Manager: the organisation tree (Entity → Teams → People), team cards and a searchable people directory | `entities`, `teams`, `team_members`, `users` |
| `/team/[id]` | One team: lead, members, add or remove members, edit or delete (if allowed) | `teams`, `team_members` |
| `/tools` | Tool catalogue with logos | `lib/tools.ts` |
| `/calendar` | Month calendar with UAE (Dubai) and Egypt (Cairo) public holidays | `lib/holidays.ts` |
| `/support` | IT toolkit and quick fixes | `lib/it-tools.ts`, `lib/support.ts` |

### Overview

A hero with the person's name and, while their profile is incomplete, a link to finish it in PIMS; a tile for every module; and
the next upcoming holidays. A first sign-up lands on `/pims?welcome=1` instead.

### PIMS (personal information)

Editable: full name, job title, department, office, phone, start date, bio. Read-only: email, employee ID
(`NV-0001` format), role, member-since and last sign-in. Includes **change password**, which requires the current
password, applies the password policy and signs out every other session.

### Team Manager

- **Hierarchy view**: a connected tree. The root is the organisation; below it are entities (departments, companies or
  business units), then teams, then the people in each team on their own line. Teams without an entity appear under
  "Not in an entity". Search highlights matching people.
- **Teams view**: cards with the lead, member count and an avatar stack.
- **Directory**: everyone in the portal with job title, department, office, role and team count. Admins can change a
  person's role here.
- Actions available depend on role; see [roles-and-permissions.md](roles-and-permissions.md).

### Tools

Two top-level tabs, **Open source** and **Closed & paid**, each split into **AI tools** and **Other tools**. Each card
shows a logo, name and one-line description with a link. Search filters across the lot.

### Calendar and holidays

A navigable month grid. UAE (Dubai) and Egypt (Cairo) holidays are different colours with a legend. Holidays that
depend on the lunar calendar are flagged as **expected** because the final date is announced shortly before.
Data covers 2026 and 2027; extend `lib/holidays.ts` each year.

### IT and support

An IT toolkit (remote help, diagnostics, network, recovery, security, utilities) with search, and a list of quick
fixes for common problems.

## Command palette

`Ctrl K` / `⌘K` opens a palette listing every page from `lib/nav.ts` with its description. Arrow keys move, Enter
opens, Escape closes.
