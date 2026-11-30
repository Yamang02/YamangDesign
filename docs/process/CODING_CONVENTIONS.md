# YamangDesign 프로젝트 코딩 컨벤션

E26 보일러플레이트 점검(E26 P06)·E27 Audit Remediation에서 도출한 **이 저장소에 적용하는** 규칙이다. basis 전문(CN-01, CC-01~05 등)은 vibe_boilerplate `docs/basis/convention/coding/` 및 스택 문서를 본다.

---

## 1. Workspace·레이어·의존성 (E27 P01, E26 P04/P06 CC-04)

Workbench 앱 코드는 `apps/workbench/src/` 아래에 둔다. 이 앱 안의 레이어는 다음 별칭과 의존 방향을 사용한다.

| 레이어 | 경로 | 별칭 | 허용 의존 |
|--------|------|------|-----------|
| Workbench Domain | `apps/workbench/src/domain/**` | `@domain/*` | `@shared/*`, 상대·도메인 내부 |
| Workbench App | `apps/workbench/src/app/**` | `@app/*` | `@domain/*`, `@shared/*`, `@app/*` |
| Workbench Shared | `apps/workbench/src/shared/**` | `@shared/*` | `@shared/*`, 외부 라이브러리 |

- **Workbench 레이어 규칙:** Domain과 Shared에서 `@app/`을 import하지 않는다. (ESLint `no-restricted-imports`로 차단.)
- **Library 규칙:** `packages/design`은 React, React DOM, Headless UI에 의존하지 않는다. `apps/**`, `@app/*`, `@domain/*`, `@shared/*`, `@yamang/workbench`를 import하지 않는다. 이 소스 import 경계는 root `scripts/check-library-boundaries.mjs`가 검사하며 Library lint에서 실행된다.
- **공개 API 소유권:** `packages/design`의 공개 exports와 subpath는 공개 API이므로 승인된 계약 변경으로만 추가한다(최초 계약: E33 P04 contract-freeze).
- 상세 아키텍처: [docs/design/ARCHITECTURE.md](../design/ARCHITECTURE.md).

## 2. TypeScript·설정

- `strict`, `noUnusedLocals`, `noUnusedParameters`를 유지한다.
- Workbench의 경로 별칭은 `apps/workbench/tsconfig.app.json`에 정의된 `@domain`, `@app`, `@shared`만 사용한다(깊은 상대경로 남용 지양).
- 앱 설정 파일은 `apps/workbench/` 아래에 둔다. 예: `vite.config.ts`, `tsconfig.app.json`, `eslint.config.js`, `stylelint.config.mjs`, `vitest.config.ts`.

## 3. 린트·품질 게이트 (E27 P06·P07)

- Workspace 완료 전 `pnpm lint`, `pnpm test`, `pnpm typecheck`를 모두 실행한다.
- Root의 `pnpm lint`, `pnpm test`, `pnpm typecheck`는 workspace 패키지로 위임한다. `pnpm build`는 Workbench 빌드를 실행한다.
- Workbench 단독 실행은 `pnpm --filter @yamang/workbench run <script>`를 사용한다.
- Workbench 앱 스크립트는 `apps/workbench/scripts/`에 둔다. 예를 들어 색·크기 리터럴 검사는 `apps/workbench/scripts/check-runtime-literals.js`이며 lint에 포함된다. Library 역의존 검사는 root `scripts/check-library-boundaries.mjs`이며 Library lint에서 실행된다.
- **미사용 심볼:** `@typescript-eslint/no-unused-vars` (error), `_` 접두로 의도적 미사용 표시.
- **React Hooks:** `react-hooks/exhaustive-deps`는 **error** — effect/useMemo 의존성 누락을 merge 전에 막는다.
- 스타일: Stylelint는 CSS·CSS Modules; TS/TSX 내 색·크기 리터럴은 앱 스크립트가 담당한다.

## 4. 주석·문서 (CC-05, E27 P07)

- 긴 맥락·정책은 **`docs/design`** 등 공식 문서; 코드에는 파일 상단 블록과 `@see docs/...` 정도.
- 구현부 인라인에 설명·단계 나열을 두지 않는다. 예외: Sonar `NOSONAR`, ESLint disable 한 줄, export 직상 JSDoc, 대형 데이터 맵의 **카탈로그용** 구간 표시(파일 상단에 용도 명시).
- 요약: [ARCHITECTURE.md § 코드 위생](../design/ARCHITECTURE.md#코드-위생cc-05과-모듈-주석).

## 5. 네이밍·구조 (E26 P06 CN-01 샘플링)

- 도메인 용어: `palette`, `theme`, `token`, `semantic` 등 일관 사용.
- App 훅: `use*` 접두. boolean props·상태: `is` / `has` / `can` 선호.
- Domain에 **try/catch로 비즈니스 흐름 제어**를 두지 않는다(점검 기준 0건 유지 목표).

## 6. Git·브랜치 (E27 P05, GC-01)

- 에픽: `epic/E##-{scope}`, 기능: `feat/E##/P##-{scope}` 등 — `docs/epic`의 E##·P##와 대응.
- 커밋: Conventional Commits, 에픽 작업 시 본문에 `Refs: E##/P##` 권장.

## 7. 변경 시

- 이 문서는 **프로젝트 단위** 약속이다. basis나 보일러플레이트가 갱신되면 에픽/백로그에서 재점검해 반영한다.
