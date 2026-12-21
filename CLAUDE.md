# Lent

npm-workspaces monorepo: `packages/shared` (`@lent/shared`, zod schemas), `apps/api` (`@lent/api`, Fastify),
`apps/mobile` (`@lent/mobile`, Expo + Expo Router). Node 22 (`.nvmrc`).

## Commands

- `npm ci` — install from `package-lock.json`
- `npm run gate` — typecheck, then lint, then test; must stay green
- `npm run typecheck` — `tsc --noEmit` in every workspace
- `npm run lint` — `eslint .`
- `npm run test` — every workspace's tests, non-watch
- `npm run complexity` — complexity rules only (`complexity` 10, `max-depth` 3, `max-params` 4,
  `max-lines-per-function` 80); pass files and flags after `--`, e.g.
  `npm run complexity -- apps/api/src/app.ts --format json`
- `npm test -w @lent/api` (or `@lent/mobile`, `@lent/shared`) — one workspace's tests;
  `npm test -w @lent/api -- src/app.test.ts` — one file
- `npm run dev -w @lent/api` — run the API on `PORT` (default 3000) with `tsx watch`

## Conventions

- TypeScript strict everywhere. No `any`, no `@ts-ignore`.
- Every API request and response body is a zod schema in `packages/shared/src`, re-exported from
  `src/index.ts`. The API parses requests with it; the app parses responses with it. Never redefine a
  shared type locally.
- API routes live in `apps/api/src/routes/<feature>.ts` as Fastify plugins, registered in `buildApp`
  (`apps/api/src/app.ts`) with one line each.
- API tests use `buildApp()` and `app.inject()`, never a real port.
- The app calls the API only through `apps/mobile/src/api/http.ts` (`request`) and one file per
  feature in `apps/mobile/src/api/<feature>.ts`. Nothing else calls `fetch`.
- Mobile tests mock `global.fetch`; screens are tested with `renderRouter` from
  `expo-router/testing-library`. Keep tests out of `apps/mobile/app/` (every file there is a route).
- No network, no secrets, no Docker. Tests must not depend on wall-clock time.
- Tests first: red, then green, one slice at a time.
- Keep `npm run gate` green and every function within the complexity limits.
