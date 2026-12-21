---
name: implementation-plan-authoring
description: Use after a design is approved or requirements are clear when work needs executable Tasks, acceptance checks, and verification. Do not use to execute Tasks or mark work complete.
---

# Implementation Plan Authoring

Own the transition from approved design to executable Tasks. Resolve container paths, templates, and verification policy from the consumer `AGENTS.md`, the authorities it identifies, and `agent-workflow.config.json` when present. Never invent a path.

## Choose one container

| Container | Use |
|---|---|
| Active Epic Phase | An active Epic Phase owns the slice |
| Standalone Brief | Narrow standalone work |
| Backlog | Work is not ready to plan |

Never create a Brief that duplicates an Epic Phase.

## Plan format

- **agent-workflow JSON** (`phases/P##.plan.json` or a Brief `plan.json`): the `ep`/`br` skills and `agent-workflow/schemas/plan.v1.json` own the shape. Apply the method below to fill `owners`, `tasks`, `accept`, and `checks`; do not add Markdown sections the schema does not have.
- **Markdown** (existing `P##.<name>.md` Phases or single-file Briefs): keep the existing format and the sections below.

## Task contract

Each Task states outcome, bounded scope, acceptance, verification, and blocking dependencies.

Name the verification commands with `test-selection-and-verification` rather than inventing an ad hoc check list per Task. Follow project policy for what work-stage verification may include (for example whether tests are authored during implementation, and whether running-app or browser observation belongs to agents or to a user verification lane). Do not add test-writing Tasks when project policy defers tests and the user did not ask for them.

Use Product/Dev SSOT for durable meaning and invariants. Inspect code for current implementation and actual paths. Do not require a manually maintained capability/current-state ledger.

For standalone work, prefer one coherent Plan. If the proposed work grows across multiple domains/layers or needs independently verifiable migration slices, stop expanding the Plan and route it to Epic triage.

## Ownership & boundaries

Every Brief design and executable Epic Phase identifies ownership before Tasks (a Markdown **Ownership & Boundaries** section, or JSON `owners`). Identify only responsibilities the planned change creates, relocates, or composes; do not copy a project-wide owner inventory.

For each material responsibility, state: **responsibility/guarantee**, **existing or proposed owner and ownership dimension** (policy, state instance, mechanics, data, composition, or presentation as relevant), **upstream Product/Dev authority or existing public contract**, and **consumer/adapter boundary**. Mark an unverified owner or library gap as an open decision instead of treating a proposal as authoritative. Resolve frontend owners through the project's frontend conventions; prefer native or library mechanics and require a verified gap for custom adapters.

When a Phase creates a new consumer of an existing Product/Dev capability (for example a second collection, picker or content surface), additionally identify the **applicable inherited guarantees** and the planned verification of each. Do not limit coverage to the reference implementation's copied handlers or shared imports. An exclusion is valid only when backed by the owning Product/Dev contract; otherwise record an unresolved coverage gap. Keep the coverage local to the changed consumer, not in a new global registry.

Markdown section shape (omit irrelevant ownership dimensions):

```md
## Ownership & Boundaries

| Responsibility / guarantee | Owner (dimension) | Authority / public contract | Consumer / adapter boundary |
|---|---|---|---|
| <changed responsibility> | <existing or proposed owner; mark unverified> | <Product/Dev link or public API evidence> | <who composes it; verified exception if needed> |

Open ownership questions: <none, or specific unresolved evidence/decision>.

<!-- Only for new consumers of an existing contract; omit for unrelated work. -->
| Inherited guarantee | Applies? / authority-backed exclusion | Consumer binding | Acceptance / verification |
|---|---|---|---|
| <relevant behavior from upstream contract> | <yes or documented reason for no> | <adapter/composition responsibility> | <observable behavior or check> |
```

Tasks that change such responsibilities must include acceptance requiring implementation to conform to the recorded owner and public contract, without duplicating library/native or upstream responsibilities. For a new consumer, acceptance must cover all applicable inherited guarantees; a passing check/build or an imported shared adapter alone is not proof of behavioral conformance. Execution must re-check the actual code and current SSOT; planned ownership is not proof and may be corrected in the owning Plan before implementation. Do not require an ownership row for pure copy/style changes, and do not turn workflow documents into permanent architecture authority.

## SSOT consistency check

Before finalizing Tasks, check the planned change against the project's Product and Dev SSOT. If implementing it would leave either inconsistent — contradicts a stated promise or invariant, or requires one that does not yet exist — add an explicit Task in this Plan to update that document alongside the code change. Do not defer the update to the backlog or a follow-up Plan.

## Status honesty

New Tasks remain unchecked. Historical test results are not current evidence. Completion is updated only by execution after inspecting artifacts and verification.

Update a Brief or Epic index only when the project keeps one; do not create a manual status list the project does not maintain.

## Documentation governance

Creating, moving, or materially updating the project's Dev SSOT requires `dev-documentation-governance`; run only the documentation checks the project actually declares before claiming the documentation slice complete.
