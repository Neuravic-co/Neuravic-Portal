# Roles and permissions

Roles are defined in [`nbe/auth/roles.ts`](../nbe/auth/roles.ts). Pages hide controls a person cannot use, but
**every Server Action checks again on the server**.

## Roles

| Role | Summary |
| --- | --- |
| Admin | Everything a manager can do. The first account to sign up becomes admin. |
| Manager | Manages teams and people, adds tools, and approves leave for the teams they lead |
| Member | Uses every page for themselves |

Everyone else starts as a member. An unknown role value is treated as member (`asRole`). `canManage(role)` is true for
admins and managers; it is the check behind every row marked "Admin, Manager" below.

## Permission matrix

| Action | Admin | Manager | Member |
| --- | :---: | :---: | :---: |
| Overview, own PIMS records, benefits, support, calendar | Yes | Yes | Yes |
| Request leave and report sick days | Approved at once | Approved at once | Waits for approval |
| Approve or reject other people's leave | Everyone's | Their teams' members | No |
| View contract, equipment, civil status and insurance | Yes | Yes | Yes |
| Edit civil status (marital status, children, certificates) and insurance beneficiaries | Yes | No | No |
| Add a tool | Yes | Yes | No |
| See every team, the full org chart and the whole directory | Yes | Yes | Own team only |
| Add a person, create a team, move a person | Yes | Yes | No |
| Admin section: block or unblock accounts, force a password reset, sign someone out, read the audit log, back up and download the database | Yes | No | No |

## Rules

- A person belongs to one team. Moving them, or making them a team's lead, takes them out of any other team, and they
  stop leading it.
- A member who becomes a team's lead is made a manager.
- Team names are unique, case-insensitive. A sub-team belongs to its parent's entity.
- People added, people moved and teams created are written to the audit log.
- An account with `account_status = 'blocked'` cannot sign in. Blocking also ends its sessions, and nobody can block
  themselves or force their own password reset.
- Forcing a password reset makes the current password unusable, signs the person out, and emails a single-use link. It
  is refused when email is not set up, because the person would have no way back in.
- Blocking, unblocking, forced resets and ending sessions are all written to the audit log.

## Adding a permission

1. Add a helper next to `canManage` in `nbe/auth/roles.ts` and test it in `test/unit/roles.test.ts`.
2. Call it at the top of the Server Action and return an error when it fails.
3. Use the same helper in the page to decide whether to show the control.
4. Audit the action if it is sensitive (`nbe/services/audit.ts`, then [data-model.md](data-model.md)).
