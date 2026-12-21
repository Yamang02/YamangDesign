---
name: br
description: Use only when the user explicitly invokes BR or br to discuss and author or materially revise a standalone Brief. Do not use when an active epic Phase owns the work, to implement the Brief, or to mark work complete.
---

# BR — Brief Authoring

Turn an explicit `/br` request into one executable Brief without duplicating an Epic Phase. A Brief is a bounded single work item that one worker can implement and verify in one run. Brief and Epic are siblings, not lifecycle stages.

Read `agent-workflow.config.json` at the project root first. `config.*` below means its keys. A role in `config.skills` that is absent means that step is skipped.

## Layout

```text
<config.paths.briefs>/<YYYY-MM-DD>-<slug>/
  Readme.md     human view: problem, decision, authority links, user verification
  plan.json     the worker's instruction (agent-workflow.plan/v1), unit = directory name
  report.json   written by the worker
```

Existing single-file Markdown Briefs stay in Markdown. Revise them in their own format.

## Workflow

1. Read the active Epics, `config.paths.briefIndex`, the relevant authority under `config.authority.roots` (found through `config.authority.routing`), and the code.
2. If an active Epic Phase owns the slice, stop and route to `ep`. If the work crosses several domains or needs staged slices, route to `ep`.
3. When the approach is unsettled, use `config.skills.brainstorm` and get approval before writing the plan.
4. Write `Readme.md` in `config.language`: problem, chosen approach, authority anchors, decisions, and a `config.humanLanes.userVerificationHeading` section for facts only observable in the running app (scenario, observation, expected value; non-gating).
5. Write `plan.json` by the same plan rules as `ep`: minimal `read` anchors, `owners` with SSOT anchors and explicit gaps (method from `config.skills.planAuthoring`), file reservation, tasks with checkable `accept`, `checks` from `config.checks` matching the files, and only Brief-specific `forbid`. Follow `config.skills.verification` and `config.policies` for what checks may include.
6. Run `node agent-workflow/scripts/check-reports.mjs <brief dir>` until 0 errors.
7. Add the Brief to `config.paths.briefIndex`.

## Boundaries

- Do not implement the Brief, write its report, or archive it.
- Do not duplicate an Epic-owned plan.
- Do not gate anything on the user verification section.
- Do not create or switch branches.

## Done when

- Exactly one Brief owns the approved approach and plan.
- Every task has an outcome and checkable acceptance; every responsibility has an owner or an explicit gap.
- `check-reports` passes for the Brief.
