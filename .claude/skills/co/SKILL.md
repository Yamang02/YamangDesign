---
name: co
description: Use only when the user explicitly invokes CO or co to close out and archive an existing standalone Brief or Epic. Synchronize durable documentation, preserve honest completion evidence and outstanding work, then archive the owning artifact in the same workflow. Do not use for ordinary implementation or implicit completion.
---

# CO — Closeout and Archive

Explicit archival of a whole Epic or Brief. `/imp` implements; `/co` reconciles, audits the change, and archives. Archiving is not completion evidence.

Read `agent-workflow.config.json` at the project root first. `config.*` below means its keys. A role in `config.skills` that is absent means that step is skipped.

## Resolve target and status

1. Resolve the given Epic or Brief, or an unambiguous active one from the conversation. A Phase id resolves to its Epic; never archive one Phase.
2. JSON units: run `node agent-workflow/scripts/check-reports.mjs <dir> --diff`. Read the Readme, the plans' `unit`/`goal`/`accept` ids, and every report. Markdown units: read the Readme and every Phase document in full.
3. Inspect the current code for each claimed outcome and apply `config.skills.completion` before calling anything complete. Distinguish completed, partially completed, and unverified. The user verification lane stays non-gating and owned by the user. An explicit `/co` authorizes archiving unfinished work when gaps and risks are preserved; it never authorizes a false completion claim.

## Incremental audit

Audit only what this Epic or Brief changed (`rev.base` of the first unit to the current revision):

1. Run `config.audit.scripts`. Record each failure as a finding.
2. For each changed responsibility, compare the code with the SSOT anchors the plans named in `owners`. Look for drift: SSOT says one thing, code does another; a rule now enforced in two places; a new owner competing with an existing one.
3. For each `report.ssot` entry with `delta: "needed"`, either make the update now or record a finding.
4. Write `<dir>/findings.json` (`audit.kind: "incremental"`, `audit.since` the base revision). Route each finding: fix now (`state: fixed`), `ssot`, `backlog`, another Epic or Brief, or `wontfix` with a reason.

## Reconcile and archive

1. Update only durable semantics, invariants, contracts, and routing in the SSOT supported by the current code. Do not copy implementation inventories into SSOT. Follow `config.skills.docsGovernance` for its documentation roots.
2. Move every `backlog` item from reports and every finding routed to `backlog` into `config.paths.backlog` through `config.skills.backlogTriage`, one row each. Do not silently drop work.
3. JSON Epics: run `render-reports.mjs <dir> --write`. Then write a short closeout section in the Readme (in `config.language`): outcome, what remains, where it went. Markdown units: update the owning document with truthful status, evidence, gaps, and deferred work.
4. Move the Epic directory to `config.paths.archive.epic`, or the Brief (directory or single file) to `config.paths.archive.brief`. Keep every plan, report, and findings file.
5. Update `config.paths.epicIndex` / `config.paths.briefIndex` and links meant to stay navigable. Do not rewrite historical archive content for cosmetics.
6. Inspect the moved files and the diff. Run the documentation checks from `config.checks` whose paths match. Report the archive path, SSOT changes, findings routed, checks run, and remaining gaps.

## Boundaries

- `/co` is the archival authorization for the selected artifact only.
- Do not implement outstanding tasks to make the artifact look complete.
- Do not create or switch branches, commit, push, or merge without separate authorization.
