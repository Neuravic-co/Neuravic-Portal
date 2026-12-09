---
name: clean-code
description: Clean-code rules for the Neuravic Portal. Use when writing, changing, reviewing or refactoring any code in this repository (nfe, nbe, database, test, scripts, deployment), and before committing.
---

# Clean code in the Neuravic Portal

Follow these rules for every change. When a rule and existing code disagree, follow the rule and fix the code you touch.

## Where code goes

| Folder | Holds | May import |
| --- | --- | --- |
| `nfe/` | Next.js routes, components, styles, public files | `nfe`, `nbe`, `database` |
| `nbe/actions/` | Server Actions: parse, authorise, validate, write, audit, redirect | `nbe`, `database` |
| `nbe/services/` | Database reads and writes, one file per area | `nbe`, `database` |
| `nbe/rules/` | Pure business logic (calendar, leave rules, org views). No I/O | `nbe` |
| `nbe/auth/`, `nbe/email/` | Sessions, passwords, roles, rate limits, mail | `nbe`, `database` |
| `nbe/data/` | Fixed, typed lists | nothing |
| `nbe/i18n/` | English and Arabic copy | `nbe` |
| `nbe/utils/` | Small shared helpers (form parsing, formatting) | `nbe` |
| `database/` | Connection, schema, migrations, reference data | `database` |
| `test/unit/`, `test/integration/`, `test/e2e/` | `node --test` tests and Playwright tests (see the `write-tests` skill) | anything |

- `nbe/` and `database/` never import from `nfe/`.
- A component used by one section lives in `nfe/components/<section>/`; shared ones in `nfe/components/ui/`.
- New top-level folders need a reason. Prefer an existing folder.

## Naming

- Files and folders: `kebab-case` (`leave-row.tsx`, `password-policy.ts`). One concept per file, named after it.
- Components: `PascalCase`. Functions and variables: `camelCase`. Constants and fixed tables: `UPPER_SNAKE_CASE`.
- Name by meaning, not type: `pendingLeaves`, not `list2` or `data`. Booleans read as questions: `isOwner`, `canManage`.
- Server Actions end in `Action` when they sit next to a plain function of the same name (`decideLeaveAction`).
- Use the same word for the same thing everywhere (a "person" is never also a "user" in one file).

## Imports

- In `nbe/` and `database/`, relative imports carry the `.ts` extension so `node --test` runs without a bundler.
- Everywhere else use the aliases `@nfe/*`, `@nbe/*` and `@database`. No deep `../../..` chains.
- `import "server-only"` at the top of any module that touches the database, cookies or secrets.

## Functions and components

- Small and single-purpose. If you need "and" to describe it, split it.
- Return early instead of nesting. No `else` after `return`.
- No magic numbers or strings: name them (`MAX_LEAVE_DAYS`) next to where they are used, or in `nbe/rules/`.
- Pure logic goes in `nbe/rules/` with a unit test; pages and actions call it.
- Server components by default; add `"use client"` only for state, effects or browser APIs, and keep that part small.
- State a person can share or reload (tabs, filters, selection) goes in the URL, not in `useState`.

## Server Actions

Always in this order: parse with `nbe/utils/form.ts` → `requireUser()` → permission check (`canManage`, ownership) →
validate → write (in `transaction()` when more than one statement) → `audit()` if sensitive → `redirect` or
`revalidatePath`. Return `FormState` errors instead of throwing for anything a person can fix. Never trust hidden
buttons: re-check permissions in the action.

## Data and security

- SQL uses bound parameters only. Never build SQL from input.
- Copy rows (`{ ...row }`) before passing them to client components; never pass password hashes or tokens.
- Secrets come from the environment; never hard-code or log them.

## Text and styling

- Every visible string lives in both `nbe/i18n/en.ts` and `nbe/i18n/ar.ts`. No literal copy in components.
- Use design tokens and the classes in `nfe/styles/ui.css`; section styles go in `nfe/styles/<section>.css`. No inline
  colours. See `docs/design-system.md`.

## Comments

- Say why, not what. Delete comments that repeat the code.
- No commented-out code, no `TODO` without an owner and a reason, no `console.log` outside `scripts/`.

## Remove what is unused

Delete unused exports, files, CSS rules, dictionary keys and dependencies in the same change that stops using them.
Do not keep code "just in case".

## Before you finish

Run, from the repository root:

```bash
npm run lint && npm run typecheck && npm test
npm run build              # when routes, config or server code changed
npm run test:e2e           # when sign-in, sign-up or the shell changed (after a build)
```

Update `docs/` when behaviour, routes, roles, data or folders change. After editing any skill, run `npm run skills:sync`.
