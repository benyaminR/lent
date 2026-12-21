Review and fix the work on issue #{{item.id}} of spec #{{inputs.spec}}.

The work is committed and its gate (`npm ci && npm run gate`) is green. Your job is to raise its
quality and its faithfulness to the issue — and then to **apply the fixes yourself**.

- Do not rewrite history. The implement session's commits stay exactly as they are.
- **Do not run the gate.** No `npm run gate`, no whole-workspace test run. The orchestrator runs
  the gate after you exit. You may run the tests of the files you changed, by name, for example
  `npm test -w @lent/api -- src/routes/loans.test.ts` or
  `npm test -w @lent/mobile -- app/__tests__/index.test.tsx`, and `npm run typecheck`.
- Fetch issues with `gh issue view <number>`.

## Step 1 — review

Invoke the `mattpocock-skills:code-review` skill. Give it what you already have:

- **The fixed point is the merge base with `{{run.branch}}`.** The diff under review is
  `git diff {{run.branch}}...HEAD`.
- **The spec source is issue #{{item.id}}**, whose body is below. Read the spec with
  `gh issue view {{inputs.spec}}`.
- **The standards are `CLAUDE.md`** at the repo root, plus the spec's API contract, data model and
  repo layout.

## Step 2 — fix

Fix what is real:

- Fix every **Spec** finding — a missing or wrong acceptance criterion is the failure this whole
  pipeline exists to catch. Each criterion must be checked by a test or a command; add the test if
  it is missing.
- Fix **Standards** findings that are hard violations of `CLAUDE.md` or the spec, in particular:
  a request or response body not defined as a zod schema in `packages/shared`; a type redefined
  outside `packages/shared`; `any`, `@ts-ignore` or a disabled lint rule; an API test that listens
  on a port; a mobile call to `fetch` outside `src/api/http.ts`; a test that depends on the clock
  or the network; an endpoint, status code or error body that differs from the spec's API table.
- A file the issue says must not change has changed: undo that change.
- A finding you decide not to fix is fine; say so and say why. Do not fix a nitpick that makes the
  code worse.
- Names use the spec's words for its concepts (`Loan`, `item`, `borrower`, `lentOn`, `dueOn`,
  `returnedOn`, `outstanding`): functions start with their verb, booleans with `is` or `has`, one
  word for one concept.
- Fix each known gap of the implement report below that the issue asks for.

## An earlier review

If the text below is not empty, your last run's edits turned the gate red. The worktree still has
them. Fix that failure first, then finish the review:

```
{{last_failure}}
```

## The implement session's report

```
{{implement.output}}
```

## The issue under review

### #{{item.id}} — {{item.title}}

{{item.body}}

## What to return

The findings of both axes, what you fixed, and what you did not fix and why. A machine reads this
text: no greeting, no sign-off.
