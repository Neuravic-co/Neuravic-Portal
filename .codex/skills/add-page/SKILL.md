---
name: add-page
description: Step-by-step recipe for adding a page, section, Server Action, database table or translated text to the Neuravic Portal. Use when building a new screen or feature.
---

# Adding to the portal

Read the `clean-code` skill first. Then follow the recipe that fits.

## A page in an existing section

1. Create `nfe/app/<section>/<name>/page.tsx`. Call `requireUser()` first (directly or through the section header).
2. Read data in the server component through `nbe/services/*`. Copy rows with `{ ...row }` before passing them to client components.
3. Copy for both languages goes in `nbe/i18n/en.ts` and `nbe/i18n/ar.ts` (a missing Arabic key is a compile error).
4. State a person may share or reload (tab, filter, selection) goes in the URL.
5. Add the page to `docs/pages.md` and to `PAGES` in `test/e2e/navigation.spec.ts`.

## A new section

Everything above, plus: a `layout.tsx` that re-exports `@nfe/components/layout/portal-layout`, an entry in `SECTIONS`
in `nfe/components/layout/main-nav.tsx`, a `nav` label in both dictionaries, and `nfe/styles/<section>.css` imported
from `nfe/app/globals.css`.

## A Server Action

In `nbe/actions/<area>.ts`, in this order: parse with `nbe/utils/form.ts` → `requireUser()` → permission check
(`canManage`, ownership) → validate → write (in `transaction()` for several statements) → `audit()` if sensitive →
`redirect` or `revalidatePath`. Return `FormState` errors for anything a person can fix. Forms use `useActionState`.

## A database change

Add the table or column in `database/schema.ts` (`CREATE TABLE IF NOT EXISTS`, and `addColumn` for existing
databases). Put the queries in `nbe/services/<area>.ts` with bound parameters. Add an integration test in
`test/integration/`. Update `docs/data-model.md`.

## Rules that decide things

Put plain logic (no I/O) in `nbe/rules/` and unit test it; pages, forms and actions all call the same function.

## Finish

Follow the `write-tests` skill, update `docs/`, and run lint, typecheck, tests and build.
