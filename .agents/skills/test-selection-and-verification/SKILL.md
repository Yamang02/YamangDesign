---
name: test-selection-and-verification
description: Use when choosing or running verification for a change, deciding when automated tests are authored under project policy, classifying tests, changing test placement or suite configuration, or deciding whether a target, unit, core, full, manual, or user-verification lane matches a change. This skill selects and runs checks; evidence-before-completion owns final success claims.
---

# Test Selection and Verification

Own **logical verification selection and execution facts**, not completion authorization. Select by dependency boundary (kind) and claim scope (lane), never by a fixed duration. Kind and lane are orthogonal.

## Project verification policy

Resolve these from the consumer `AGENTS.md`, the Dev SSOT it identifies (development guide, test conventions), and `checks` / `policies` / `humanLanes` in `agent-workflow.config.json` when present. Other skills refer to this section.

| Policy | Options | If the project is silent |
|---|---|---|
| Commands | The project's declared commands per stack and lane | Inspect manifests; never invent a command or run one the manifest lacks |
| Test authoring timing | **During implementation** (write justified tests with the change) or **merge hardening** (no new tests at work stage; tests written before merging into the integration branch) | During implementation, only when behavior or risk justifies it |
| Running-app observation | **Agent** (browser/runtime checks when material and available) or **user verification lane** (agents never launch the app or drive a browser) | Agent, recording unavailable environments as unverified |
| User verification heading | The project's heading (for example `## User verification`) | `## User verification` |

An explicit user request for tests, TDD, or browser checks in the current request overrides the work-stage default. Surface a conflict between project documents instead of choosing silently.

## Logical verification boundary

Agent and CI verification covers behavior, data, state transitions, DOM semantics, accessibility contracts, keyboard/focus movement, IPC/API crossings, and structural invariants.

- Do not add or require screenshot comparison, pixel diff, computed-style, actual-rect, paint-order, z-index/stacking, CSS cascade, hover/focus appearance, color, spacing, typography, shadow, or animation-appearance assertions in DOM-only tests. Use real-browser or visual tools only when visual fidelity is in scope, the tools exist, and policy lets agents run them.
- In jsdom (or similar), assert rendered structure, roles, names, states, content, callbacks, and interaction outcomes. Do not infer a CSS result from a class name or inline style.
- A green build does not establish browser behavior.

## Kind (dependency boundary)

| Kind | Boundary |
|------|----------|
| Unit | No real DB, filesystem, browser, or external process |
| Component | DOM environment and one UI/hook logical boundary, backend mocked |
| Integration | Real local database/filesystem or multiple real adapters, API boundaries, migrations |
| E2E | Built app and browser-based logical flow |
| Manual | Real user data, deployed environment, credentials, external services, performance dependencies |
| User verification | Running app / real browser observed by the user — only when policy routes it there |

## Lane (execution purpose)

Target → Unit → Core → Full → Manual are agent lanes. Core is **not** an alias for unit: it adds selected component/integration tests that protect core contracts (data integrity, transactions, isolation, binding/event). Map each lane to the project's declared commands. When a runner ignores path filters, use a direct runner invocation for target runs instead of reporting a filtered wrapper as evidence.

## User verification lane

When policy routes running-app observation to the user, author rows the **user** runs; never run or check them off yourself. Each row names:

1. **Scenario** — how to reach the state (URL, debug scenario, or steps).
2. **Observation point** — a stable readout (debug panel entry, `data-*` attribute, visible label).
3. **Expected value** — a concrete label/value pair, not a prose impression.
4. **Result** — left empty for the user.

If no scenario can expose the fact as a measured value, say so in the row. Adding a missing debug source is implementation work owned by a Task.

This lane is **non-gating**: it never becomes a Task acceptance condition, Phase checkbox, or closeout evidence; rows live under the project's user verification heading, outside Tasks and status sections; an empty or failing row is user-owned residue, not an unmet agent condition.

## Test authoring timing

- **During implementation** policy: write tests when the changed contract or risk justifies them, following the portfolio rules below. TDD still requires an explicit request (`layered-tdd-workflow`).
- **Merge hardening** policy: at work stage (Task, Brief, Epic Phase) prioritize clear ownership and simple implementation, verify with code inspection plus affected-stack checks/builds, and do not write, require, or plan new tests; a pre-existing failing test is recorded as merge-hardening input. Tests are written in `branch-completion-options` before merging.

## Test portfolio decisions

Default to **no new test**, including unit tests. Before adding or changing one, identify a durable invariant or concrete high-cost failure at a responsibility boundary, and inspect existing/static coverage. A behavior being observable or a function being pure is not sufficient. Source boundaries are Product/Dev contracts and current externally observable behavior, not historical component structure or old test snapshots.

Choose one disposition per affected test: **retain**, **simplify**, **consolidate**, **replace**, or **remove**. Do not automatically repair every failing assertion.

- Retain tests protecting stable Domain/Application invariants, data integrity, transactions, isolation, IPC/API crossings, or essential event-to-state/command transitions. Keep only representative cases when many input combinations exercise the same rule.
- Prefer the cheapest boundary that detects the risk; unit tests are optional, not a quota.
- Consolidate overlapping assertions across route, page, widget, and primitive tests that protect the same failure mode. Do not create one test per UI element, file, branch, or workflow bullet.
- Avoid pinning exploratory UI composition, internal React state, mock call sequences, DOM nesting, CSS class names, token numeric values, or frequently renamed ownership structures unless they form an explicit stable contract.
- For planned-to-change surfaces, avoid expanding characterization coverage merely to preserve a superseded design.
- When a test fails, distinguish product regression, intentional contract revision, obsolete implementation-coupled assumption, test-harness fault, and environment flake. A passing test is not evidence that the historical expectation remains valid.
- Removal or replacement requires checking the protection being lost. Never silence an actual product regression by deleting its test.
- Reuse current fixtures/harnesses only when they reduce coupling; do not introduce a large generic test infrastructure to make one test pass.

Keep the outcome lightweight: affected contract, existing coverage, selected disposition, and remaining risk.

## Select by claim scope

1. Identify the changed stack and contract type (pure logic, UI/component, API/integration, persistence, migration, security, deployed/runtime behavior).
2. Reproduce the failure or define the acceptance requirement before choosing a check.
3. **Work-stage closeout** (Task, Brief, Epic Phase): the affected stacks' declared checks (the plan's `checks` for agent-workflow units). Add tests and broader lanes only as the authoring policy allows.
4. Running an existing narrow target while debugging is allowed but is not automatically a closeout condition.
5. **Pre-merge**: the project's declared pre-merge verification, plus merge hardening when policy requires it.
6. Full suites for repository-wide or release claims only.
7. Manual only when its environment is available and the acceptance condition requires it.
8. Route running-app, real-browser, or visual observation according to the running-app policy.

Structural checks the project declares for its architecture (import-boundary lint, layer registries, and similar) are standard target verification when a change renames, moves, splits, or adds role-bearing files.

## Place tests

Follow the project's test naming and placement conventions. When it has none, colocate tests with the owning module and name them by kind.

## Return facts

Report the exact command, exit code, failed count, and lane. Distinguish `passed`, `failed`, `not run`, and `not available`. Say "check/build passed", "target passed", "core passed", or "full passed" only at the matching scope. When policy routes running-app observation to the user, do not report the unobserved app as a verification gap. Hand these facts to `evidence-before-completion`; do not infer that all requirements are complete.

## Done when

- The chosen command matches the dependency boundary and intended claim.
- The selected checks assert logical contracts and do not smuggle visual appearance assertions into DOM-only tests.
- The raw outcome and unavailable manual checks are explicit.
- No broader completion claim was inferred from the selected suite.
- Test authoring followed project policy and the portfolio rules; additions were justified by uncovered high-risk failures, not feature count.
- Facts routed to a user verification lane are scenario-addressed, measured-value rows that gate nothing.
