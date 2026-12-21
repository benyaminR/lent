Implement issue #{{item.id}} of spec #{{inputs.spec}} in this repository.

You are on the item branch of this issue, cut from the last green commit of `{{run.branch}}`.
This worktree is yours alone. Read the spec with `gh issue view {{inputs.spec}}`: it holds the data
model, the API contract, the repo layout and the scope for every Unit.

Where the issue is ambiguous, pick the reading that best fits the spec, and record the assumption
in your report.

## The project

Lent: an npm-workspaces monorepo, TypeScript strict everywhere, no network, no secrets, no Docker.

- `packages/shared` (`@lent/shared`) — zod schemas and their inferred types, consumed as TS source.
  Vitest.
- `apps/api` (`@lent/api`) — Fastify. `buildApp({ store, now })` in `src/app.ts`; routes are
  Fastify plugins in `src/routes/<feature>.ts`, one register line each in `buildApp`. In-memory
  `LoanStore` in `src/store.ts`. Vitest.
- `apps/mobile` (`@lent/mobile`) — Expo, Expo Router (`app/`), TypeScript. All `fetch` goes
  through `src/api/http.ts`; one API file per feature in `src/api/<feature>.ts`. jest-expo with
  `@testing-library/react-native`.

## Read first

- `CLAUDE.md` at the repo root: the commands and the conventions. They are rules, not hints.
- **If there is no `package.json` yet, you are building the scaffold.** The repo has only a README.
  The issue is your whole brief. Create `.gitignore` (with `node_modules`) **before** your first
  `npm install`: every file in this worktree is committed when you exit. Commit
  `package-lock.json`, and make sure `npm ci && npm run gate` passes from a clean state.

## How to build it — test first

Use the `mattpocock-skills:tdd` skill and work its red → green loop.

**The seams are already agreed.** Do not ask which seams to test. Test at these, and add no other
test runner or suite:

- **Shared schemas** — Vitest, `packages/shared/src/*.test.ts`: parse valid and invalid values.
- **API** — Vitest, `apps/api/src/**/*.test.ts`: `buildApp({ store: createMemoryStore(), now: () => new Date("…") })`
  and `app.inject()`. Never listen on a port. Pure helpers (like a summary function) get their own
  unit tests.
- **Mobile API client** — jest, mock `global.fetch`, assert the URL, method and body, and the
  parsed result.
- **Screens** — jest, `renderRouter` from `expo-router/testing-library` at the route under test,
  `global.fetch` mocked, queries by visible text, accessibility label or `testID` as the issue
  names them.

- Red before green, one vertical slice at a time, only enough code to pass the test in front of you.
- Expected values come from the issue's `## What to build`, its `## Acceptance criteria` and the
  spec — never recomputed the way your own code computes them.
- **Do not refactor as part of the loop.** A review session runs on this branch after you exit.
- Every request and response body is a zod schema in `packages/shared/src`. The API parses
  requests with it and the app parses responses with it. Do not redefine a shared type locally.
- If the issue says a file must not change, do not change it. Sibling Units build in parallel and
  rely on that to merge cleanly.

## You are not alone on this machine

Other Units of this spec build at the same time, each in its own worktree, each running its gate.
Never wait for another run and never look for one. Tests are slower beside their neighbours; that
is not a fault. Jest and Vitest must not depend on wall-clock time: inject `now`, and use
`waitFor`/`findBy*` for async UI, never a fixed sleep.

## The gate you must pass

```
npm ci
npm run gate          # typecheck, lint and test across every workspace
npm run complexity    # not in the gate, but a later step simplifies what it finds
```

While you work, run one workspace (`npm test -w @lent/api`, `npm test -w @lent/mobile`,
`npm test -w @lent/shared`) or one file
(`npm test -w @lent/api -- src/routes/loans.test.ts`). Run `npm run gate` before you finish.

Give each command a Bash `timeout` of three times its time. A command that reaches its timeout is
hung, not slow: read what it printed and find the cause (a jest run left in watch mode, an open
handle, a server that listens). The shell is zsh on macOS: there is no `timeout` command. The
orchestrator runs `npm ci && npm run gate` after you exit, and **its result is the only one that
counts** — do not report success you have not seen.

## An earlier attempt

Every attempt after the first runs in the same worktree, with the work of the attempt before it
already committed. Build on that work — do not delete it and start again. If the text below is not
empty, it is why the last attempt failed:

```
{{last_failure}}
```

## The issue

### #{{item.id}} — {{item.title}}

{{item.body}}

## What to return

A short report: what you built, which acceptance criteria you believe are met, any assumption you
made, and the gate result you last saw. End with `## Known gaps`: each criterion or detail you did
not build or could not meet, and why. Write `None.` if there is none. A machine reads this text: no
greeting, no sign-off.
