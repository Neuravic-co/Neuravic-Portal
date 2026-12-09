# Roles and permissions

Defined in [`lib/roles.ts`](../lib/roles.ts) and enforced in [`app/actions/team.ts`](../app/actions/team.ts). The UI
hides controls a person cannot use, but **every action re-checks on the server**.

## Roles

| Role | Badge | Summary |
| --- | --- | --- |
| Admin | blue | Manages roles, people and every team and entity |
| Manager | green | Creates teams (and leads them); manages the teams they lead |
| Member | grey | Sees teams and the people directory; manages their own profile |

The first account to sign up becomes admin. Everyone after starts as member. An unknown role value is treated as
member (`asRole`).

## Permission matrix

| Action | Admin | Manager | Member |
| --- | :---: | :---: | :---: |
| View overview, tools, calendar, support | Yes | Yes | Yes |
| View teams, hierarchy and people directory | Yes | Yes | Yes |
| Edit own profile, change own password | Yes | Yes | Yes |
| Create a team (`canCreateTeams`) | Yes | Yes | No |
| Edit or delete a team | Any team | Teams they lead | No |
| Add or remove members of a team (`canManageTeam`) | Any team | Teams they lead | No |
| Create, edit, delete entities | Yes | No | No |
| Change anyone's role | Yes | No | No |

## Rules and guard rails

- A manager who creates a team is made its lead.
- Deleting an **entity** keeps its teams; they show under "Not in an entity" until moved.
- Deleting a **team** removes its memberships (cascade) and is audited (`team.deleted`).
- The portal **always keeps at least one admin**: demoting the last admin is refused.
- Role changes are audited (`role.changed`), as are team and entity deletions.
- Team and entity names are unique, case-insensitive.
- Leads and entities chosen in forms must exist; input is length-limited and checked server side.

## Adding a permission

1. Add a helper next to `canCreateTeams` / `canManageTeam` in `lib/roles.ts` and unit-test it in `tests/roles.test.ts`.
2. Call it at the top of the Server Action and return `NOT_ALLOWED` when it fails.
3. Use the same helper in the page to decide whether to render the control.
4. Audit the action if it is sensitive (`lib/audit.ts`, then [data-model.md](data-model.md)).
