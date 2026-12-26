# Neuravic Portal: notes for Claude

The internal Neuravic portal: Next.js 16 and React 19 in `nfe/`, the server side in `nbe/`, PostgreSQL in `database/`.
Read [README.md](README.md) first, and [docs/](docs/README.md) for details.

## Next.js

This Next.js version has breaking changes: APIs, conventions and file structure may differ from what you know. Before
writing framework-level code, read the relevant guide in `node_modules/next/dist/docs/` and heed deprecation notices.

## Layout

- `nfe/`: the Next.js app (routes, components, styles, `proxy.ts`, `next.config.ts`). Next runs with `nfe` as its
  directory (`next dev nfe`), so `nfe/next.config.ts` sets the repository root for Turbopack and file tracing.
- `nbe/`: actions, auth, services, rules, email, data, i18n, utils. It never imports from `nfe/`.
- `database/`, `test/` (`unit`, `integration`, `e2e`), `deployment/`, `scripts/`, `docs/`.
- Imports: `@nfe/*`, `@nbe/*`, `@database`; relative imports with `.ts` inside `nbe/` and `database/`.

## Commands (run from the repository root)

```bash
npm run db:up                  # local PostgreSQL in Docker (needed by dev and tests)
npm run dev                    # http://localhost:5174
npm run lint && npm run typecheck && npm test
npm run build && npm run test:e2e
npm run docker:up              # portal + Mailpit in Docker
```

## Rules

- Follow the `clean-code` skill in `.claude/skills/clean-code/` for every change; `write-tests` for tests and `add-page` for new features.
- Skills live in `.claude/skills/`. Codex reads the same files from `.codex/skills/`: after editing a skill run `npm run skills:sync` (CI runs `npm run skills:check`).
- Every change needs a test at the lowest layer that can show it (unit, integration, then browser).
- Never commit `.env`, `data/` or databases.
- Keep `docs/` in step with behaviour, routes, roles, data and folders.

For how the application works, read @AGENTS.md
