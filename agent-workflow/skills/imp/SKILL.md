---
name: imp
description: Use only when the user explicitly invokes IMP or imp to implement a specified standalone Brief, Epic Phase, or bounded set of its Tasks. Execute the existing plan without creating a duplicate plan or silently expanding scope.
---

# IMP — Plan Implementation

Execute one existing plan unit: an Epic Phase, a Brief, or explicitly selected Tasks of one. `/br` and `/ep` author plans, `/rv` reviews them, `/imp` executes, `/pm` orchestrates and reviews, `/co` closes out.

Read `agent-workflow.config.json` at the project root first. `config.*` below means its keys. A role in `config.skills` that is absent means that step is skipped.

## Resolve the target

Accept a plan path, a unit id (`E271/P03`), an Epic Phase directory entry, or a Brief directory. Use an unambiguous active artifact from the conversation when none is given. Never invent a target. If the user asks for implementation without any plan, do not fabricate one; work normally or ask for `/br`.

- `phases/P##.plan.json` or a Brief `plan.json` → **JSON mode**.
- A Markdown Phase (`P##.<name>.md`) or a single-file Markdown Brief → **Markdown mode**.

## JSON mode

Follow `config.paths.workerContract` (the worker contract) exactly. In short:

1. Read the plan, the contract, `config.paths.projectRules`, and only the anchors the plan names.
2. Verify `after`, `gates`, and the plan's premises against the code before editing. Verify `owners` against current authority, public contracts, and native or library APIs.
3. Implement only the plan's tasks inside its file reservation. Load language, debugging, or security skills only when their descriptions directly apply.
4. Inspect your actual diff against every `accept` item. Run the plan's `checks` (selection rules: `config.skills.verification`). Apply `config.skills.completion` before claiming any item `met`.
5. Update the SSOT the change requires in the same change.
6. Write the report, run `check-reports` on the unit, then commit through `config.skills.commit` only if checks passed.
7. Reply with one line: `<STATE> <report path>`.

When the user selected only some Tasks, report the others as `unverified` with note `not selected` and use `state: "partial"`.

## Markdown mode (existing Markdown plans)

1. Read the whole Phase or Brief. For an Epic Phase read its header, Input contract, and the Handoff record of each predecessor; verify the Input contract against the code. Stay inside its owned files.
2. Confirm each Task has outcome, scope, acceptance, verification, and dependencies; repair small drift in the owning document before continuing.
3. Before a Task that adds or moves responsibility, compare its Ownership & Boundaries with current authority, public contracts, native or library capability, and code. A missing or contradicted owner stops that slice for a decision.
4. Per Task: implement within scope, run the work-stage checks, inspect the diff against every acceptance item, apply `config.skills.completion`, and only then mark the Task complete.
5. Finalize: remove temporary code and logs; classify leftovers as fix-now, defer-with-risk, or backlog (`config.paths.backlog`); update required SSOT alongside code; fill the Phase Handoff record (built, deviations, open issues, commands with exit codes) even if you remember the work; correct the Output contract and mark affected successors when reality differs.
6. Commit through `config.skills.commit` after checks pass.

## Boundaries

- Never expand scope silently or create a competing plan or owner.
- Do not push, merge, move bookmarks, create or switch branches, or open a worktree without separate authorization.
- Leave final reconciliation and archival to an explicit `/co`.
- Running-app observation stays in the user verification lane unless `config.policies` say otherwise.
