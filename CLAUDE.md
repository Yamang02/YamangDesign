# YamangDesign — Claude Code

작업 전에 [AGENTS.md](AGENTS.md)를 먼저 읽는다.

## Coding conventions

Follow **[docs/process/CODING_CONVENTIONS.md](docs/process/CODING_CONVENTIONS.md)** before editing any source file.

Key rules:
- Workbench source lives under `apps/workbench/src/**`; its configuration is under `apps/workbench/`, and app scripts under `apps/workbench/scripts/`. The library boundary checker is root-level at `scripts/check-library-boundaries.mjs`.
- `apps/workbench/src/domain/**` and `apps/workbench/src/shared/**` must not import `@app/*` (ESLint enforced).
- `packages/design` must not depend on React, React DOM, or Headless UI. Its source must not import from `apps/**`, `@app/*`, `@domain/*`, `@shared/*`, or `@yamang/workbench` (root boundary checker enforced). Public exports and subpaths are public API; add them only through an approved contract change (first frozen in E33 P04 contract-freeze).
- Before claiming work complete, run `pnpm lint`, `pnpm test`, and `pnpm typecheck`.
- `react-hooks/exhaustive-deps` is an **error** — fix dependency arrays, don't suppress.
