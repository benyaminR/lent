Review the architecture of the code that spec #{{inputs.spec}} changed on `{{run.branch}}`.

**Change no code.** Do not commit, do not push, do not file issues. This is a report only. Read the
spec with `gh issue view {{inputs.spec}}`.

Use the `mattpocock-skills:improve-codebase-architecture` skill (if it is not available, use
`mattpocock-skills:codebase-design`), and follow its steps 1 and 2 with these changes:

- The intended shape is in the spec's repo layout and `CLAUDE.md`: the contract in
  `packages/shared`, Fastify route plugins over a `LoanStore` in `apps/api`, and one API module per
  feature over `src/api/http.ts` in `apps/mobile`. Say where the code leaves that shape, and where
  that shape itself is the problem.

- The direction is the code that this spec changed: `git diff --name-only {{run.base}}...{{run.branch}}`.
  Look there first, and at the modules it calls.
- Write no report file: everything you have to say goes in your answer. Any file you leave in this
  worktree is committed to the run branch.
- Do not ask "Which of these would you like to explore?", and do not start step 3.

## What to return

Markdown, for the pull request body. Start with `## Architecture`. Give the top recommendations,
at most five, strongest first. For each: a title, its strength (`Strong`, `Worth exploring` or
`Speculative`), the files, and two or three sentences on the problem and the change. If you find
nothing worth a change, say so plainly.
