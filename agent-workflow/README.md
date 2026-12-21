# agent-workflow

A portable pack for running planned work with agents while keeping token use low. Plans and reports are small JSON files with a fixed schema; humans steer from one Markdown Readme per Epic; chat carries only pointers.

The pack has no runtime dependency beyond Node.js 20+, and it does not depend on any agent product's structured-output feature. Any agent that can read files, run a command, and write a file can be a worker or a PM.

## Contents

```text
agent-workflow/
  README.md               this file
  worker-contract.md      rules every worker follows (plans point here, never copy it)
  config.schema.json      schema of the per-project config
  schemas/
    plan.v1.json          agent-workflow.plan/v1     one unit of work (Epic Phase or Brief)
    report.v1.json        agent-workflow.report/v1   what the worker did, observed facts only
    findings.v1.json      agent-workflow.findings/v1 plan review or audit output
  scripts/
    check-reports.mjs     validate plans, reports, findings; cross-check them; optional VCS diff
    render-reports.mjs    write the progress table into a Readme; print a 3–5 line report summary
    install-skills.mjs    copy skills/ into the project's agent skill folders, or check drift and edits
  skills/                 ep, br, imp, rv, co, pm (generic; read the project config)
  templates/              epic Readme, plan, report, example project config
  __tests__/              node --test suite for the scripts
```

## Roles and flow

| Step | Who | Reads | Writes |
|---|---|---|---|
| `/ep` or `/br` | planner (human with agent) | SSOT, code | Readme.md, `phases/P##.plan.json` or `plan.json` |
| `/rv` | reviewer agent | Readme, plans, code | `review.json` |
| `/pm` | PM (human or agent) | Readme, plan headers, reports | dispatch lines, `review` field in reports, plan edits, Readme decisions |
| `/imp` | worker agent | one plan, worker contract, anchored sections | code, SSOT updates, `reports/P##.json` |
| `/co` | closer agent | Readme, reports, diff | `findings.json`, SSOT, backlog, archive move |

A worker's final chat line is `<STATE> <report path>`. The PM runs `check-reports`, verifies the diff, and records a verdict. Humans read the Readme's generated progress block or ask for `render-reports --summary`.

## Install in a project

The pack must live at `<project root>/agent-workflow/`: skills and the worker contract call `node agent-workflow/scripts/...`. The source of truth is the `agent-workflow/` folder of [YamangAgentSkill](https://github.com/Yamang02/YamangAgentSkill). Never edit the installed copy; change the source and update.

From a checkout of the source repository, `node scripts/install.mjs --project <dir>` does the vendoring and step 2 below, together with the shared skills; create the config (step 1) first. See the source's `docs/distribution.md`. The manual ways follow; after a manual update, the pack digest recorded by the installer no longer matches, so do not mix the two.

Pick one way to bring the folder in. A Gist cannot hold folders and the source repository is private, so Gists are not used.

**A. Vendored git tree.** The pack is committed into the project, so clones and CI need no access to the private source repository. `read-tree` takes only the `agent-workflow/` folder at an exact source revision.

```sh
git remote add yamang-agent-skill https://github.com/Yamang02/YamangAgentSkill.git
git fetch yamang-agent-skill main
git read-tree --prefix=agent-workflow/ -u yamang-agent-skill/main:agent-workflow
git commit -m "agent-workflow from YamangAgentSkill $(git rev-parse --short yamang-agent-skill/main)"
# update later: replace the folder with the new revision and commit
git fetch yamang-agent-skill main
git rm -rq agent-workflow
git read-tree --prefix=agent-workflow/ -u yamang-agent-skill/main:agent-workflow
git commit -m "agent-workflow from YamangAgentSkill $(git rev-parse --short yamang-agent-skill/main)"
```

The commit message records the source revision. (`git subtree add` needs the whole repository at the prefix, and `git subtree split` refuses a prefix that is not in the consumer's tree, so plain `read-tree` is used.) In a jj repository, run these in the colocated git workspace and then `jj git import`.

**B. git submodule.** Pins an exact revision, but every clone and CI job needs access to the private source. Mount the whole repository and link the folder:

```sh
git submodule add https://github.com/Yamang02/YamangAgentSkill.git .yamang-agent-skill
ln -s .yamang-agent-skill/agent-workflow agent-workflow
```

Symlinks need `core.symlinks=true` on Windows; use A there.

**C. Plain copy.** Copy the folder from a checkout and write the source commit in the commit message.

Then, in every case:

1. Create `agent-workflow.config.json` at the project root from `templates/agent-workflow.config.example.json`. `config.schema.json` documents every key. This file is the only place for the project's paths, commands, language, and policies; it is never copied back to the source repository.
2. Run `node agent-workflow/scripts/install-skills.mjs`. It copies `skills/*` into each folder in `install.targets` (for example `.claude/skills`, `.agents/skills`). Run it again after every update; `--check` reports drift, and edits to anything `scripts/install.mjs` installed; `--retire` deletes skills listed in `install.retire`.
3. Add `node agent-workflow/scripts/check-reports.mjs` and `node agent-workflow/scripts/install-skills.mjs --check` to the project's checks, and optionally `node --test agent-workflow/__tests__/agent-workflow.test.mjs`.

Project-specific facts never go into the skills: paths, check commands, SSOT roots, policies, language, and which project skills fill roles such as commit or verification all live in the config. The example config (`templates/agent-workflow.config.example.json`):

```json
{
  "$schema": "./agent-workflow/config.schema.json",
  "schema": "agent-workflow.config/v1",
  "project": "my-app",
  "language": "en",
  "paths": {
    "epics": "docs/epics",
    "briefs": "docs/briefs",
    "archive": { "epic": "docs/archive", "brief": "docs/archive/briefs" },
    "backlog": "docs/backlog.md",
    "projectRules": ["AGENTS.md"],
    "workerContract": "agent-workflow/worker-contract.md"
  },
  "naming": { "epicPrefix": "E" },
  "authority": { "roots": ["docs/architecture"] },
  "vcs": { "tool": "git", "changedFiles": "git diff --name-only {base} {result}" },
  "checks": [
    { "id": "web", "paths": ["src/**"], "commands": ["npm run check", "npm run build"] }
  ],
  "humanLanes": { "userVerificationHeading": "## User verification" },
  "policies": ["Agents do not launch the app; running-app checks go to the user verification lane."],
  "skills": { "commit": "commit" },
  "install": { "targets": [".claude/skills"] }
}
```

Skill roles the pack looks up in `config.skills`: `commit`, `planAuthoring`, `verification`, `completion`, `docsGovernance`, `backlogTriage`, `brainstorm`, `epicLifecycle`. A missing role skips that step.

## Rules the schemas enforce

- Strings in plans, reports, and findings stay under 200 characters. Long explanations become references.
- References are repo-relative paths with an optional `#heading-anchor` (GitHub-style slug), `#Symbol`, or `:line`. `check-reports` verifies that paths exist and Markdown anchors resolve. Once a unit is `done` with an `ACCEPT` review, references that stop resolving in its plan and report are warnings, because later work may move or delete files.
- Every plan accept id appears exactly once in the report. `met` needs evidence.
- Every touched file is inside the plan's reservation or declared in `outside_reservation`; exclusive resources are never touched.
- `done` means all accept items met, all plan checks reported with exit 0, no blockers, no SSOT update `needed`.
- `--diff` compares the reported files with the VCS change between `rev.base` and `rev.result`.

## Layout it expects

```text
<paths.epics>/<id>.<YYYY-MM-DD>_<slug>/Readme.md
                                      phases/P01.plan.json
                                      reports/P01.json
                                      review.json | findings.json
<paths.briefs>/<YYYY-MM-DD>-<slug>/Readme.md, plan.json, report.json
```

Directories without JSON plans (for example older Markdown Epics) are ignored by the scripts, so a project can adopt the pack from its next Epic.

## Versioning

Schema ids carry a major version (`/v1`). A breaking change will ship as new `/v2` schema files next to the `/v1` ones, so existing units keep validating while a project migrates.
