Resolve a merge conflict in this worktree.

A merge is **in progress and conflicted** here. It belongs to issue #{{item.id}} — {{item.title}} —
of spec #{{inputs.spec}}: either the item branch merging into `{{run.branch}}`, or the last green
commit of `{{run.branch}}` merging into the item branch before a retry. `git status` shows which.

```
{{last_failure}}
```

## The rules

- **Never `git merge --abort`, and do not commit.** Resolve every conflicted file and leave it
  without conflict markers. The orchestrator finishes the merge after you exit; a merge that is
  no longer in progress fails the Unit.
- Do not invent new behaviour to make a conflict go away.

## How to resolve

Both sides are wanted work: `{{run.branch}}` holds sibling issues of the same spec, already merged
and green. Preserve both intents where they can coexist. Where they truly cannot, keep the one the
spec asks for. Read #{{item.id}}, the spec (`gh issue view {{inputs.spec}}`) and the sibling issues:
the intent behind each side is written down there. Read `git log` on both sides for the same reason.

In this repo the likely conflicts are small and additive: two route registrations in
`apps/api/src/app.ts`, two links on `apps/mobile/app/index.tsx`, two re-exports in
`packages/shared/src/index.ts`. Keep both. For `package-lock.json`, never hand-merge it: resolve
`package.json` files first, then take `{{run.branch}}`'s lockfile (`git checkout --theirs` or
`--ours`, whichever side is the run branch) and run `npm install` to bring it in line, then
`git add` it.

A merge can break a test that passed on both sides. Run the tests of the files you resolved, by
name (for example `npm test -w @lent/api -- src/app.test.ts`), and fix what the merge broke. The orchestrator runs the full gate after the merge.

## What to return

Which files you resolved, what you chose on each incompatible hunk and why, and the test result you
last saw. A machine reads this text.
