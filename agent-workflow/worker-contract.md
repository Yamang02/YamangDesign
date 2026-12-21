# Worker contract

agent-workflow v1. Every agent that executes a plan unit (an Epic Phase or a Brief) follows these rules. Plans never copy them; they point here.

The project's own rules come first: read the files listed in `config.paths.projectRules` of `agent-workflow.config.json`. Where they are stricter than this contract, they win.

## Inputs

1. The plan JSON you were given (`phases/P##.plan.json` or a Brief's `plan.json`). It is your only task description. If the dispatch message says anything the plan does not, the plan wins and you report the difference as a deviation.
2. This contract.
3. The anchors in `plan.read`, `plan.owners[].owner`, and `plan.owners[].ssot`. Read the anchored section, not the whole file.
4. A predecessor's report only when your plan's `after` names it. Read its `state`, `successor` facts addressed to you, and `contracts`. Do not read its chat, logs, or other phases' plans.

## Before you start

- Every phase in `plan.after` must have a report with `state: "done"`. Every `plan.gates[]` entry must be `met` or `waived`. Otherwise stop and write a `blocked` report with a `dependency` blocker.
- Check the plan's premises against the code: the files exist, the symbols and contracts named in `read` and `owners` are what the plan says. A false premise is a `premise` blocker, not something to work around.
- If you did an earlier phase yourself, verify it from the code anyway. Memory is not evidence.

## While you work

- Edit only files matching `plan.files.edit` or `plan.files.create`. Never touch `plan.files.exclusive`.
- A file outside the reservation that you must change goes into `report.files.outside_reservation` with a one-line reason. If `plan.files.forbid_extra` is true, stop instead and report an `authority` blocker.
- Delegate to the owners in `plan.owners`. Do not create a competing owner for policy, state, mechanics, or execution that already has one. A missing or contradicted owner is an `authority` blocker.
- Follow every item in `plan.forbid` and every policy in `config.policies`.
- When the change alters a durable rule, update the SSOT document named in `plan.owners[].ssot` in the same change and record it in `report.ssot` as `updated`. If you cannot, record `needed`; the unit is then not `done`.
- If a public contract must differ from the plan, do not improvise: write `state: "contract_change"` with a `decision` blocker. Do not edit successor plans.

## The report

Write `reports/P##.json` (Epic) or `report.json` (Brief) next to the plan, valid against `agent-workflow/schemas/report.v1.json`.

- Report observed facts only. A value you did not observe is `null`. `checks[].exit` is the exit code you saw, never a guess.
- Every accept id of the plan appears exactly once in `report.accept`. `met` needs at least one evidence reference to something you inspected.
- References are repo-relative: `path`, `path#heading-anchor`, `path#Symbol`, or `path:line`. Check evidence may be `cmd:<command>`.
- Strings stay under 200 characters. No logs, stack traces, diffs, or prose recaps. A link replaces a paragraph.
- `files` lists every path changed, added, or removed between `rev.base` and `rev.result`.
- `successor` holds only facts a later phase needs that its plan could not predict.
- `backlog` holds out-of-scope problems you found, one line each with a location.
- Leave `review` absent. The PM owns it.
- `state` is `done` only when every accept item is `met`, every plan check passed, no blocker remains, and no SSOT update is `needed`.

## Finish

1. Run `node agent-workflow/scripts/check-reports.mjs <your unit dir>` and fix every error in your own report.
2. Commit through the project's commit skill (`config.skills.commit`) once checks pass. Do not push, merge, or create branches unless the project rules allow it.
3. Your final chat message is one line: `<STATE> <report path>`, for example `DONE docs/workflow/epic/E271.2026-12-11_x/reports/P02.json`. Nothing else. The report is the message.

## Never

- Edit a plan file, another unit's report, or a Readme progress block.
- Copy rules, SSOT text, or plan text into the report.
- Mark something `met` because another agent said so.
- Launch the app or a browser to observe behavior unless the project policies allow it.
