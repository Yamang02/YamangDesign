---
name: branch-completion-options
description: Use only when the user asks to merge, open a PR, keep, discard, or clean up the current branch/worktree after implementation. Owns pre-merge integration verification (and merge hardening when project policy defers tests to merge) for the requested merge/PR. Do not trigger automatically when code or an epic is complete.
---

# Branch Completion Options

Own user-requested branch/worktree disposition. It does not decide whether implementation requirements are complete.

## Before mutation

1. Apply `evidence-before-completion` to the implementation claim and use `test-selection-and-verification` for the agreed verification scope.
2. Inspect the current branch, worktree, dirty files, upstream, and likely base.
3. If verification fails, report it before offering merge or PR.
4. Preserve unrelated user changes.

## Integration verification

Confirm the target branch and compare against its actual merge base, not an assumed default branch.

- Build a feature list from `git diff <base>...HEAD` and the branch's workflow artifacts (Epic Phases, Briefs). Name each implemented feature and its owning layer and stack.
- Audit feature-to-test coverage with `test-selection-and-verification`.
- **When project policy defers test authoring to merge hardening**, write the justified tests now, before the merge mutation: core contracts first (data integrity, transactions, isolation, adapter/IPC failure projection), then UI logical behavior. Repair or replace pre-existing tests the branch broke, recording intentional contract changes rather than silently loosening assertions.
- **Otherwise**, add only missing justified regression tests.
- Run the project's pre-merge verification command when it declares one; do not assume a root `verify`. Do not merge while it fails.
- Report each feature with its test file(s), or an explicit reason when a feature gets no test (for example visual-only, which belongs to a user verification lane).

Committing hardening tests follows the user's commit instructions; do not commit unasked.

## Options

Offer only options valid for the current repository state:

- merge locally into the confirmed base
- push and open a PR
- keep the branch/worktree unchanged
- discard, only with explicit destructive confirmation

Creating or switching a branch still requires an explicit user request. Pushing, opening a PR, merging, deleting a branch, and removing a worktree are separate external mutations; execute only the selected action.

## Safety

- Never discard without explicit confirmation naming the target.
- Never remove a worktree that contains uncommitted or unrelated work.
- Keep PR branches/worktrees unless the user requests cleanup.
- Rerun the agreed verification after a local merge before claiming the merged state passes.

## Done when

- For a merge/PR, integration verification (and merge hardening where policy requires it) is reported before the mutation.
- The exact requested disposition is executed and the resulting branch/worktree state is reported, or
- A failing verification or ambiguous/destructive target is reported without mutation.
