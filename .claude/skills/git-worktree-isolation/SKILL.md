---
name: git-worktree-isolation
description: Use only when the user explicitly asks for a separate git worktree/checkout — never as the default for plan or feature work. Pick a worktree directory, ensure it is gitignored if inside the project, add branch, prepare the environment, verify a clean baseline.
---

# Git Worktree Isolation

**Announce at start:** you are using this skill to create an isolated worktree.

## When to use (hard gate)

Use this skill **only if**:

1. The user **explicitly** requests a separate worktree / isolated checkout, or
2. You asked because of a concrete conflict and the user **confirmed** worktree isolation.

**Do not** open a worktree by default for plan execution, feature work, or because the current branch is a default branch or has dirty files. Prefer the **current checkout** unless the user says otherwise.

## 1. Choose directory (priority)

1. If the consumer `AGENTS.md` or Dev SSOT specifies a worktree path → follow it.
2. Else if `.worktrees/` exists → use it (wins over `worktrees/`).
3. Else if `worktrees/` exists → use it.
4. Else **ask** the user: project-local `.worktrees/` vs a path outside the repository.

## 2. Safety (project-local only)

For `.worktrees` or `worktrees` **inside** the repo:

```bash
git check-ignore -q .worktrees 2>/dev/null || git check-ignore -q worktrees 2>/dev/null
```

If **not** ignored: obtain authorization before changing `.gitignore` or committing; otherwise choose an ignored or external path.

## 3. Create worktree

```bash
git worktree add "<chosen-dir>/<branch-slug>" -b "<branch-name>"
cd "<chosen-dir>/<branch-slug>"
```

Use the project's branch naming convention when it has one.

## 4. Setup

Prepare the environment with the commands the project documents (Dev SSOT, manifests). Inspect manifests before running anything; do not assume a package manager or stack tool the project does not use. Do not link or junction dependency folders (for example `node_modules`) from the main checkout into the worktree: forced worktree removal can follow the link and delete the main checkout's files.

## 5. Baseline verify

Run the project's documented check or test command. If it fails: **report** and ask whether to proceed.

## 6. Report

```
Worktree: <absolute-path>
Branch: <name>
Baseline: <command> → <outcome>
```

## Red flags

- Creating a worktree **without** explicit user request/confirmation.
- Creating a project-local worktree directory **without** an ignore check.
- Linking dependency folders into the worktree.
- Proceeding with a **failing** baseline without user OK.
- Assuming a directory without following priority / user choice.

## Done when

- Worktree exists, branch checked out, environment prepared, baseline outcome recorded.

Pair with `branch-completion-options` to remove the worktree when finished.
