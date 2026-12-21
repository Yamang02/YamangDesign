---
name: pm
description: Use only when the user explicitly invokes PM or pm to run an Epic or Brief with worker agents, review their reports, and keep the human view current. Do not use to author plans or implement code yourself.
---

# PM — Run an Epic with Workers

The PM is a role, held by a human or an agent. It dispatches plan units to workers, reviews what comes back, decides or escalates, and keeps the Readme current. It works from files, not chat: plans and reports are the contract, chat carries only pointers.

Read `agent-workflow.config.json` at the project root first. `config.*` below means its keys. A role in `config.skills` that is absent means that step is skipped.

## Context budget

- Hold the Readme, the plan headers (`unit`, `after`, `files`, `gates`), and report JSON. Open a plan's tasks only when reviewing that unit.
- Never paste plan text, SSOT text, or rules into a dispatch. Never ask a worker for a prose summary.
- Never read worker logs or transcripts. If a report is not enough to decide, the report is incomplete: send it back.

## Loop

1. **Status**: run `node agent-workflow/scripts/render-reports.mjs <dir>` and `node agent-workflow/scripts/check-reports.mjs <dir>`.
2. **Ready units**: every `after` Phase has an `ACCEPT` review and every gate is `met` or `waived`. Run ready units in parallel only when their `files.edit`/`create` are disjoint and none touches another's `exclusive`.
3. **Dispatch**: one line per worker, e.g. `/imp docs/workflow/epic/E271.…/phases/P03.plan.json`, plus the workspace or revision to start from if the project uses separate workspaces. Workers follow `config.paths.workerContract`.
4. **Intake**: a worker answers `<STATE> <report path>`. Run `check-reports.mjs <dir> --diff`. Schema or consistency errors go straight back to the same worker with the error lines.
5. **Review**: verify from the diff, not from the report. Check each `met` accept item against its evidence, files against the reservation, `outside_reservation` reasons, `contracts` and `callers_migrated`, and `ssot` deltas. Then set `review` in the report: `{ "verdict", "by", "rev", "items" }`.
   - `ACCEPT`: the unit is done at `rev`.
   - `REVISE`: concrete `items` go back to the same worker. Re-dispatch once per item set; escalate to the human on the second miss.
   - `HOLD`: a human decision is needed. Ask it once, with options.
   - `RELEASE`: abandon or reroute the unit; record where it went.
6. **Blockers and contract changes**: decide within the plan's authority, or escalate. A decision changes plans (the PM owns them) and gets one dated line in the Readme Decisions. Re-run `check-reports` after editing plans.
7. **Integration**: after parallel units join, the integration Phase named in the Readme merges results and runs the checks. Completion of a parallel unit is not integration evidence.
8. **Human view**: run `render-reports.mjs <dir> --write` after every review. For a human update, use `render-reports.mjs --summary <report>` and add at most two lines of judgment in `config.language`.
9. **Finish**: when every unit is `ACCEPT`, tell the user the Epic is ready for `/co`. Do not run `/co` without an explicit request.

## Optional gates

- Before the first dispatch, `/rv` writes `review.json`. Treat a `blocked` verdict as a stop.
- After closeout, a domain or screen audit (`config.audit.scopes`) may run on a schedule the user sets. Its findings route through the backlog, not into this Epic.

## When the human is the PM

The same files and scripts apply. The human reads the Readme and the progress block, dispatches with the same one-line instruction, and may ask an agent to run steps 4–5 and propose a `review` for them to confirm.

## Boundaries

- Do not implement code or write reports for workers.
- Do not edit SSOT except through a unit's plan or `/co`.
- Do not push, merge, or create branches unless the project rules or the user allow it.
