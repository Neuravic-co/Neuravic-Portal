# Pages

The header navigation is defined in [`nfe/components/layout/main-nav.tsx`](../nfe/components/layout/main-nav.tsx). Each
signed-in section is a folder in `app/` with a `layout.tsx` that wraps it in the portal shell; tabs inside a section
are real routes, so they can be linked to and work without JavaScript.

## Public (no account)

| Route | Purpose |
| --- | --- |
| `/login` | Sign in. Shows notices after sign-up, confirmation or reset (`?notice=`). Signed-in users go to `/overview`. |
| `/signup` | Create an account: name, work email, job title, department, office, password with confirmation and a policy hint. |
| `/verify-email` | Landing page for the confirmation link. Confirming is a button press, not a link visit, so mail scanners cannot use the token up. |
| `/resend-verification` | Ask for a new confirmation email. |
| `/forgot-password` | Ask for a password reset link. |
| `/reset-password` | Choose a new password from a reset link. |
| `/api/health` | `{"status":"ok"}` when the database can be read; never cached. |

## Signed in

`/` redirects to `/overview`. A first sign-up lands on `/pims?welcome=1`.

| Route | Purpose | Data |
| --- | --- | --- |
| `/overview` | Greeting and live status; alerts (account status, password or tool access running out); the next holidays and the newest benefits | `users`, `tool_access`, `nbe/data/holidays.ts`, `benefits` |
| `/pims` | Profile: personal and work details, bio, password change | `users`, `teams` |
| `/pims/contract` | Contract terms, leave allowance and printable documents (`/api/documents/contract/[doc]`) | `contracts` |
| `/pims/equipment` | Devices, phone line and tool accounts; request equipment (opens a hardware ticket) | `devices`, `phone_lines`, `tool_access` |
| `/pims/civil-status` | Marital status, spouse and children, and uploaded certificates | `family_members`, `documents` |
| `/pims/insurance` | Medical and life cover, the medical card (`/api/documents/medical-card`) and beneficiaries | `insurance_policies`, `beneficiaries` |
| `/tools` | Every tool by licence (`?filter=open\|paid\|external`) and group (AI or other) | `tools`, `nbe/data/external-portals.ts` |
| `/tools/new` | Tools added recently, by month; admins and managers add tools here | `tools` |
| `/benefits` | Partner offers, filtered by `?category=`, with how to redeem them | `benefits` |
| `/support` | Quick fixes, how tickets work, and a ticket form | `tickets` |
| `/support/issues` | The person's tickets; open ones can be closed | `tickets` |
| `/support/toolkit` | The IT toolkit by category | `nbe/data/it-toolkit.ts` |
| `/support/mobile` | Phone setup steps and what to do if a phone is lost | — |
| `/calendar` | Holiday month grid (`?month=`, `?region=`, `?day=`), coming up, this month and the whole year | `nbe/data/holidays.ts`, `leave_requests` |
| `/calendar/leaves` | Balances, the leave request form, the person's requests (and their team's pending ones for approvers) and the policy | `leave_requests` |
| `/calendar/sick-leave` | Sick balance, the report form with a certificate upload, and history | `leave_requests` |
| `/teams` | Team cards, entities and, for admins and managers, forms to add a person, create a team and move people | `entities`, `teams`, `team_members`, `users` |
| `/teams/chart` | Org chart: drag boxes to rearrange, click one for details (`?node=t3` opens a team) | same |
| `/teams/people` | Breakdowns by team, office and role, and the people directory | same |

Every Teams view takes `?q=` to search teams, people and emails.

## Admin (admins only)

The Admin section is in the header for admins only. Anyone else who opens these addresses sees the not-found page.

| Route | Purpose | Data |
| --- | --- | --- |
| `/admin/people` | Every account with team, role, status and last sign-in (`?q=`, `?status=blocked`). Block or unblock, force a password reset (needs email), sign out everywhere | `users`, `sessions`, `email_tokens` |
| `/admin/audit` | The audit log, newest first, filtered by `?action=` and searched with `?q=`, 50 per page (`?page=`) | `audit_log` |
| `/admin/backups` | Database backups: make one now, download one (`/api/admin/backups/[name]`), schedule and what is not included | files in the backups folder |

## Error pages

- `nfe/app/not-found.tsx`: the page for an address that does not exist (status 404). It is also what a member sees on
  an admin page.
- `nfe/app/error.tsx`: a page failed while rendering. Offers "Try again" and a link home, and shows the error's
  reference (`digest`) to match the server log. Server error details are never sent to the browser.
- `nfe/app/global-error.tsx`: the root layout itself failed. Shown in English and Arabic together because it has no
  language cookie to read.

There is deliberately no `loading.tsx`: it makes Next.js start streaming before a page decides, so a redirect to the
sign-in page or a not-found answer would be sent with status 200 instead of 307 or 404.

## Notes by section

### Calendar

Holidays cover 2027 for the UAE (Dubai) and Egypt (Cairo); lunar holidays are marked **expected**. A leave request
skips weekends, public holidays and days already taken. The rules live in
[`nbe/rules/leave-rules.ts`](../nbe/rules/leave-rules.ts) and are shared by the forms (to preview a request) and the Server Actions
(to check it again). Two sick days or more need a medical certificate (PDF, JPG or PNG, up to 5 MB).

### Teams

Admins and managers see the whole company; a member sees the entities, their own team and its people. The org chart
keeps dragged positions only until the page is left. Adding a person creates their account with a random password and
emails them a reset link when email is set up.

### Uploads

Certificates are checked by their first bytes, not their name, and stored under random names in
`<data folder>/uploads/<user id>/`, next to the database.
