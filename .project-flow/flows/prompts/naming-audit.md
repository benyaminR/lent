Do a hard naming audit of the run branch `{{run.branch}}`, spec #{{inputs.spec}}.

Every Unit is merged and green, and each Unit's review checked its own names. You are the only
reader who sees the names of all Units together, so the audit is relentless: every name, string,
comment and test title that the branch adds. Read the spec with `gh issue view {{inputs.spec}}`.

**Change no code.** This is a report only. Do not commit, do not push, do not file issues. Any file
you leave in this worktree is committed to the run branch.

## The rules

This repo has no naming guide of its own. The rules are:

- **The spec's vocabulary is the glossary.** Its data model and user flows name the concepts:
  `Loan`, `item`, `borrower`, `lentOn`, `dueOn`, `returnedOn`, `createdAt`, `outstanding` /
  `returned` / `all` (`LoanStatus`), `BorrowerSummary` (`name`, `outstanding`, `total`), and the
  UI words `Out`, `Returned`, `All`, `Add loan`, `Mark returned`, `Borrowers`. A synonym for one of
  these in code (`lender`, `friend`, `borrowedAt`, `open`, `active`, `pending`, `back`…) is a
  finding.
- The conventions in `CLAUDE.md`.
- TypeScript: functions and hooks start with their verb (`useLoans` counts), booleans start with
  `is` or `has`, components and types are PascalCase nouns, zod schemas share the name of their
  inferred type.

## What to audit

`git diff {{run.base}}...{{run.branch}}` is the change. Read it area by area: `packages/shared`,
`apps/api`, `apps/mobile`, root tooling, tests. Done when you have read every added line of each
area.

1. **The shape of each name**: verb-first functions, `is`/`has` booleans, the scope is in the
   name, and the name states the effect.
2. **The words**: each synonym of a spec word, in a name, a string, a comment, a test title, a log
   line, a route or a `testID`.
3. **One concept, one word, across the Units**, and one name for one thing (for example two
   helpers that format the same date under different names).
4. **New concepts with no word in the spec**: name them and suggest the word.
5. **A name that does not match its value or its body.**

Keep the **wire names** (JSON fields, query parameters, routes, error codes) in the report, but
mark each one: they are the contract in `packages/shared` and the spec, so a rename there changes
both apps and the spec.

## What to return

Markdown, for the pull request body. Start with `## Naming audit`. Then two lists, each with one
bullet for each finding, or `None found.`:

- `### Must fix` — a break of a rule above.
- `### Should fix` — a name that is correct but unclear.

Each bullet: `file:line`, the name, the rule it breaks, the name to write, and `(wire)` for a wire
name. Group the bullets that are one rename across files.
