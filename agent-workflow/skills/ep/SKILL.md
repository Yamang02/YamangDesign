---
name: ep
description: Use only when the user explicitly invokes EP or ep to discuss and author or materially revise an Epic and its Phase plans.
---

# EP — Epic Authoring

An Epic is written so that **each Phase plan can be handed to one worker agent**, several Phases can run in parallel, and any agent can continue a later Phase. The human reads the Epic `Readme.md`; workers read only their Phase plan JSON and the worker contract.

Read `agent-workflow.config.json` at the project root first. `config.*` below means its keys. A role in `config.skills` that is absent means that step is skipped.

Use an Epic only when the work crosses several domains or layers, needs several independently verifiable slices, or needs staged migration and broad integration checks. A narrow single item goes to `br`.

## Layout

```text
<config.paths.epics>/<id>.<YYYY-MM-DD>_<slug>/
  Readme.md              human view: goal, scope, decisions, progress, user verification
  phases/P01.plan.json   one worker handoff unit each (agent-workflow.plan/v1)
  reports/               written by workers (agent-workflow.report/v1); empty at authoring
  review.json            optional, written by rv (agent-workflow.findings/v1)
  findings.json          optional, written at closeout audit
```

`<id>` is `config.naming.epicPrefix` plus the next number, unique across `config.paths.epics` and `config.paths.archive.epic`. The plan `unit` is `<id>/P##`.

Existing Epics that use Markdown Phase documents stay in Markdown. Revise them in their own format; do not convert a running Epic.

## Readme.md (human)

Write it in `config.language`. It holds only what a human needs to steer:

1. Status line and goal in two or three sentences.
2. Scope and non-goals.
3. Authority: anchors into `config.authority.roots`. Link, never restate.
4. Decisions: one line each, with date. Epic-wide contracts stated once.
5. Phase graph: which Phases run in parallel, which wait, the integration point, exclusive resources and their single owner.
6. Progress: an empty block `<!-- agent-workflow:progress:start -->` / `<!-- agent-workflow:progress:end -->`, filled by `render-reports.mjs --write`.
7. `config.humanLanes.userVerificationHeading`: non-gating rows for facts only observable in the running app (scenario, what to observe, expected value). Nothing depends on them.

No Task bodies, acceptance lists, or file lists in the Readme. Those live in plans.

## Phase plans (agents)

Each `phases/P##.plan.json` validates against `agent-workflow/schemas/plan.v1.json`.

- **Cut**: one worker finishes one Phase in one run. Split where edited files or required reading diverge. Parallel Phases have disjoint `files.edit`/`files.create` and no code dependency. Do not invent parallelism; shared state means `after`.
- **after / gates**: predecessor Phases, and external conditions (`ref` to an anchor, `state` open/met/waived).
- **read**: the minimum anchors. Section anchors (`path#heading`) or symbols (`path#Symbol`), not whole directories.
- **owners**: every responsibility the Phase creates, moves, or consumes: the owner (code anchor), the SSOT anchor, consumers, and an explicit `gap` when unresolved. Follow `config.skills.planAuthoring` for the ownership method. Do not infer an owner from file placement or the first consumer.
- **files**: `edit` and `create` globs the worker may touch; `exclusive` for resources another owner coordinates (public exports, command registration, generated bindings, manifests, lockfiles, SSOT owned by another Phase). Set `forbid_extra` when any extra file must stop the worker.
- **tasks**: each has an outcome and checkable `accept` items (a type exists, a function is exported, a command is registered, a check passes). Write against predecessors' declared outputs, not their implementation details.
- **checks**: the exact commands from `config.checks` whose `paths` match the Phase's files. Follow `config.skills.verification` and `config.policies` for what work-stage checks may include.
- **forbid**: Phase-specific prohibitions only. Global rules stay in the worker contract and project rules.
- **successor_expects**: what later Phases may rely on.
- Strings stay under 200 characters. Plans reference anchors; they never copy SSOT text. If an anchor does not exist yet, the Phase that creates it owns that SSOT change and later Phases name it in `after`.

## Workflow

1. Read `config.paths.backlog`, the relevant authority under `config.authority.roots` (found through `config.authority.routing`), the code, and the active Epics.
2. Route narrow single items to `br`. When the approach is unsettled, use `config.skills.brainstorm` and get approval before writing plans.
3. Settle goal, constraints, non-goals, architecture boundaries, and acceptance intent with the user.
4. Cut Phases and design the graph. Start risky read-only investigations first so a false premise surfaces before dependent work.
5. Create the directory, Readme, and plans. Use `config.skills.epicLifecycle` for lifecycle rules if the project has one.
6. Run `node agent-workflow/scripts/check-reports.mjs <epic dir>` until it reports 0 errors, then `node agent-workflow/scripts/render-reports.mjs <epic dir> --write`.
7. Update `config.paths.epicIndex` if the project keeps one.

## Boundaries

- Do not implement code while authoring.
- Do not create reports or mark progress.
- Do not create or switch branches unless explicitly requested.
- Material changes under a documentation root governed by `config.skills.docsGovernance` follow that skill.
