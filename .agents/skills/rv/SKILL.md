---
name: rv
description: Use only when the user explicitly invokes RV or rv to perform a read-only executability review of epic documents for missing impact, architecture conflicts, false premises, verification gaps, and critical blockers. Do not edit documents or implement fixes unless separately requested.
---

# RV — Plan Executability Review

Review an Epic or Brief as an adversarial gate before execution. The plan is a proposal; the code and current SSOT are evidence.

Read `agent-workflow.config.json` at the project root first. `config.*` below means its keys.

## Target and evidence

1. Use the given Epic or Brief. Infer only when exactly one active artifact is an unambiguous target; otherwise ask.
2. Read the Readme and every plan (JSON plans, or Markdown Phase documents for existing Markdown Epics) in full.
3. For JSON plans, run `node agent-workflow/scripts/check-reports.mjs <dir>` first. Its errors are findings you do not need to rediscover.
4. Inspect the code, the authority under `config.authority.roots` (use `config.authority.routing` to find which document owns a subject and how ownership is decided), data and file boundaries, and cross-stack contracts the plans touch. Prior agent reports and stale inventories are not proof.
5. Load specialist skills only when their descriptions directly apply.

## Lenses

- Goal-to-Phase traceability; every Phase outcome independently verifiable.
- Missing consumers, affected surfaces, changed public contracts, operational impact.
- Architecture dependency violations, duplicated sources of truth.
- **Ownership**: for every responsibility a plan creates, moves, or composes, the owner, the SSOT anchor, and the consumer boundary match current authority and code. An owner inferred from file placement or a first consumer, or an unsupported claim, is a gap. Architectural ownership is distinct from file reservation.
- **Reservation**: parallel Phases have disjoint `files.edit`/`create`; exclusive resources have one owner; the integration point is named.
- False premises about current behavior or infrastructure.
- Sequencing, migration, rollback, concurrency, security, irreversible operations.
- Acceptance and `checks` that can prove the outcome under `config.policies`. Running-app facts belong to the user verification lane; missing automated tests are not a gap when policy defers them.

## Output

Write one file, `<dir>/review.json`, valid against `agent-workflow/schemas/findings.v1.json`, with `audit.kind: "plan-review"`, `audit.target` the directory, `audit.rev` the current revision, and `audit.verdict`: `blocked`, `revision-required`, or `executable`. Each finding has severity, the violated `rule` as an anchor (SSOT section, plan field like `phases/P02.plan.json#files`, or the worker contract), `at` locations, a one-line `fact`, a one-line `fix`, and a `route` (`plan`, `ssot`, `backlog`, `epic:<id>`, `brief:<id>`, `wontfix`).

Run `check-reports` once more so the review file itself validates. Then reply in `config.language` with the verdict and at most five lines naming the critical and major findings. A human who wants the full list opens `review.json`.

Do not return `executable` while a critical premise or a required ownership boundary is unverified.

## Boundaries

- Read-only except `review.json`. Do not edit plans, Readmes, backlog, or code unless separately asked.
- Do not soften missing evidence into an assumption.
- Do not expand into general code review beyond the plans' claimed impact.
