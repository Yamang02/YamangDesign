---
name: gap
description: Use only when the user explicitly invokes GAP or gap to review a completed lane, Phase, Brief, or bounded implementation diff for gaps against its plan and the project's rules, classify each finding by cause, and accumulate lessons as rule candidates. Read-only until the user confirms the findings. Not for pre-execution plan review, fixing findings, or completion claims.
---

# GAP — Implementation Gap Review

Review finished implementation against the plan that authorized it and the rules that govern it. The plan and implementer reports are claims; code, diff and command output are evidence. Classify each finding by cause so accumulated lessons can feed later rules, plan templates and enforcement.

## Workflow position

| Step | Typical owner | Relation to this skill |
|---|---|---|
| Plan authoring | `ep`, `br` | Lessons recorded here are input to later plans and templates |
| Pre-execution review | `rv` | Plan executability. Not repeated here |
| Implementation | `imp` | Produces the diff reviewed here |
| Gap review | `gap` | This skill |
| Closeout | `co` | Treats unresolved findings as outstanding work |

Resolve artifact paths and authorities from the consumer `AGENTS.md` and `agent-workflow.config.json` when present. Use the project's equivalents where names differ; a missing step is manual. This skill does not invoke other workflow skills.

## Establish the target

1. Resolve the target: lane, Phase, Brief or explicit diff range. Ask when more than one candidate fits.
2. Fix the base and head commits or change IDs. Review that range only; leave unrelated working-tree changes out and mention them.
3. Read the owning plan in full: goal, scope, owned files, exclusive resources, acceptance, decisions, non-goals.
4. Read the project's agent instructions and only the SSOT sections governing the changed responsibilities, such as architecture, ownership, conventions, enforcement policy and test timing.
5. Record every SSOT section and code path actually read. Material not read is not cited.

## Review

- **Acceptance:** each condition is met, partially met or missing in the diff.
- **Scope:** unrequested changes, edits outside owned files, edits to resources another lane holds exclusively.
- **Rules:** layer and dependency direction, ownership, duplication of an existing owner's mechanics, policy or state, stated conventions.
- **Premises:** code facts asserted by the plan or SSOT that the code contradicts.
- **Enforcement:** for each rule violation, whether an existing lint, checker, type or test should have caught it. Run the affected check commands when a finding depends on them and record exit codes.

Label every statement **Verified** (read in code, diff or output this session), **Inferred** (reasoned from verified facts) or **Unverified** (not checked, with the reason). Another agent's report is never Verified.

## Classification

Assign one primary class; name a secondary class in the evidence when it applies. When a rule violation was mechanically detectable but passed existing checks, record the violation and a separate Enforcement gap finding that references it.

| Class | Meaning | Lesson points to |
|---|---|---|
| Rule violation | A clear rule exists and the implementation does not follow it | Plan or template step that would have surfaced it |
| Enforcement gap | A clear rule exists and existing lint, checker, type or test did not prevent the violation | Enforcement candidate |
| Structural defect | Wrong ownership, layer, abstraction, lane or file split, or dependency order | Plan template or ownership rule |
| Ambiguous rule | The rule allows more than one reading | SSOT clarification |
| Missing rule | No rule covers the case | New SSOT rule |
| False premise | A code fact claimed by the plan or SSOT is wrong | Premise verification step in planning |

| Severity | Meaning |
|---|---|
| Blocking | Acceptance unmet, contract broken, or data or state at risk. The target cannot be approved |
| Major | Material deviation to fix before closeout. Approval only with an explicit user deferral |
| Minor | Local quality issue without contract impact |

## Finding fields

- **ID:** `GAP-NN`, continuing from the highest `GAP-` ID in the owning ledger.
- **Review:** `Implementation`.
- **Class**, **Severity**.
- **Location:** `file:line` or `doc#anchor`.
- **Evidence:** with its Verified / Inferred / Unverified label.
- **Impact.**
- **Proposed fix:** the smallest corrective direction.
- **Lesson:** which higher rule, template step or checker would have prevented it.

## Output

1. **Verdict** per lane or Phase: `approved` or `revision required`, with target, base..head and the read list.
2. **Findings table** with all fields above.
3. **Lessons by class**, stated as rule candidates.
4. **Questions** for the user: readings of ambiguous rules, proposed missing rules, deferrals.

## Recording

The review itself is read-only. After the user confirms, amends or drops findings:

1. Append confirmed findings to the `## Review findings` section of the owning human-readable artifact: the Epic Readme, or the Brief when standalone. For agent-workflow JSON units this is the Readme too; leave `plan.json`, reports, `review.json` and `findings.json` to their owners. If absent, add the section with a one-line purpose note and this table:

   ```markdown
   | ID | Review | Class | Severity | Location | Finding | Resolution | Lesson / rule candidate |
   |---|---|---|---|---|---|---|---|
   ```

   `Finding` summarizes evidence and impact. `Resolution` starts as the proposed fix and is later updated with the user decision and status. `Lesson / rule candidate` holds the lesson.
2. Append only; do not rewrite rows another review or person added.
3. A lesson stays a rule candidate until the user approves the change in its owning SSOT or workflow template.
4. Record enforcement candidates only. Adopting a lint rule or checker follows the project's enforcement change authority, or a separate explicit user approval when the project defines none.
5. Route test candidates to the project's test-authoring stage, such as merge hardening. Do not write tests.

## Boundaries

- Do not fix findings or edit code, tests, checkers, SSOT, checkboxes or status. Fixes return to implementation on a separate request.
- An `approved` verdict is not completion evidence; completion claims follow the project's completion gate.
- Do not soften Unverified into Verified or expand into review outside the target's plan and governing rules.

## Done when

- Target, base..head and the SSOT and code actually read are recorded.
- Every acceptance condition and owned-file boundary was checked against the diff.
- Every finding carries all fields and an evidence label.
- Nothing was recorded before user confirmation, and only confirmed findings were recorded after it.
