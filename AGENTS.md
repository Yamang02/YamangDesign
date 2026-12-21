# Agent Instructions

## Agent skills

- 공통 스킬은 YamangAgentSkill에서 설치해 커밋한 사본이다. 출처와 목록은 `.agents/skills/`와 `.claude/skills/`의 `yamang-agent-skill.json`에 있다.
- 설치된 사본과 `agent-workflow/`는 직접 고치지 않는다. 원본을 고친 뒤 다시 설치한다. `node agent-workflow/scripts/install-skills.mjs --check`가 임의 수정을 검사한다.
- 목록에 없는 프로젝트 전용 스킬(`yamang-design-stack`, `yamang-craft`, `yamang-art-page-workflow`, `local-sonarqube-agent-workflow`)은 이 저장소에서 고친다. `.agents/skills/`와 `.claude/skills/`의 내용을 같게 유지한다.
- 스킬은 `description`이 현재 작업과 직접 맞을 때만 읽는다. 전체를 미리 읽지 않는다.
- `ep`·`br`·`rv`·`imp`·`pm`·`co`는 사용자가 명시적으로 호출할 때만 쓴다. 이 저장소의 경로·검증 명령·정책은 `agent-workflow.config.json`이 소유한다.
- `/imp` 요청에는 검증된 변경의 커밋이 포함된다. Push·병합·브랜치 생성은 별도 승인이 필요하다.
- 경로·명령·코딩 규칙은 이 문서와 아래 문서가 스킬보다 우선한다. 작업 절차가 충돌하면 임의로 고르지 않고 사용자에게 알린다.

## 문서

- 제품 의미와 행동: `docs/product/`
- 기술 구조와 규칙: [docs/dev/architecture.md](docs/dev/architecture.md)와 `docs/dev/`
- 디자인 시스템: `docs/design/`
- 코딩 규칙: [docs/process/CODING_CONVENTIONS.md](docs/process/CODING_CONVENTIONS.md)
- 진행 중인 작업: `docs/epic/`, 보류한 문제: [docs/backlog.md](docs/backlog.md)

## 프로젝트 규모

- **티어:** S — 단일 저장소 POC, 소규모·에이전틱 워크플로 중심.

## Git 브랜치 (GC-01)

- 에픽: `epic/E##-{scope}`
- Phase/기능: `feat/E##/P##-{scope}`, `fix/E##/…` 등 — `docs/epic`의 E##·P##와 대응.

## 코딩 컨벤션 (프로젝트)

- 단일 요약: [docs/process/CODING_CONVENTIONS.md](docs/process/CODING_CONVENTIONS.md) — 레이어 import, lint 게이트, CC-05, 네이밍·Git (E26/E27 반영).

## AI Policy Generation

Ignore file generation (`.claudeignore`, `.cursorignore`) is managed by:

```bash
node ai/generate.js
```

Source: `ai/rules.yaml` (ignore patterns only).
