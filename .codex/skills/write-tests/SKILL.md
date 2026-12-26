---
name: write-tests
description: How to write and run tests in the Neuravic Portal (unit, integration and browser). Use when adding or changing behaviour, fixing a bug, or when asked to add tests.
---

# Writing tests

Three layers, all in `test/`. Pick the lowest layer that can show the behaviour.

| Layer | Folder | Use it for | Runs with |
| --- | --- | --- | --- |
| Unit | `test/unit/` | Pure logic with no database: `nbe/rules`, `nbe/utils`, `nbe/auth` helpers | `npm run test:unit` |
| Integration | `test/integration/` | Services against a real PostgreSQL (`npm run db:up`), in a temporary schema; rules working with stored data | `npm run test:integration` |
| End to end | `test/e2e/` | What a person does in a browser: sign-in, forms, navigation, language and theme | `npm run build && npm run test:e2e` |

`npm test` runs unit and integration together.

## Rules

- One behaviour per test, named as a sentence: `"a decision applies once: an approved request cannot be rejected"`.
- Assert the outcome, not the implementation. Test the unhappy path too (blocked, duplicate, wrong person, bad input).
- Every bug fix gets a test that fails without the fix.
- Use `node:test` and `node:assert/strict`. Relative imports with `.ts`, as in the code under test.
- Tests never share state: each file gets its own database, and no test depends on another file.
- Dates in tests are fixed (the holiday list is for 2027); never use today's date.

## Unit tests

Import the module directly. No database, no network, no clock. Example: `test/unit/leave-rules.test.ts`.

## Integration tests

```ts
import { addUser, withTemporaryDatabase } from "./support.ts";

withTemporaryDatabase("leaves");               // before any import from database/
const { listLeaves } = await import("../../nbe/services/leaves.ts");
const ada = await addUser("Ada", "admin");
```

Call `withTemporaryDatabase` first, then `await import(...)`, so the module connects to the temporary schema, which is
dropped when the file's tests finish. Server Actions call
`redirect` and read cookies, so test the services and rules they use, and cover the action itself in an e2e test.

## End-to-end tests

- Shared helpers are in `test/e2e/support/` (`account.ts`: sign-up form, sign-in, sign-out; `mailpit.ts`: reading emails).
- `auth.spec.ts` runs first and creates the admin account (the first account is always admin). Other specs sign in as
  that person with `signIn(page, person.email, person.password)`. Specs run in file order with one worker.
- Find things by role and label (`getByRole`, `getByLabel`), like a person would. Use CSS only for scoping a form.
- After clicking a submit button, wait for something visible that proves the action finished before navigating away.
- Mail-only tests skip unless `MAILPIT_URL` is set (CI sets it).

## Before you finish

```bash
npm run lint && npm run typecheck && npm test
npm run build && npm run test:e2e
```
