# Epic E35: Library Asset Migration

## 목표
- 기존 디자인 자산이 검증된 계약에 따라 이관되고 Library Catalog에서 탐색·사용 가능하다.

## 배경 / 맥락
### 현재 상태
- 기존 설계는 합의된 상위 정책이며 구현 검증은 미수행이다. 기준은 Design Handoff 및 Migration Strategy, Portfolio Public 설계이다.
### 문제
- Library Asset Migration의 결과를 독립적으로 검증하고 후속 작업에 전달할 실행 경계가 필요하다.

## 특이점
- 상태: 리뷰 전 계획. 코드 구현 및 merge/publish 승인 아님.
- 선행 조건: E34 완료.
- 브랜치: `epic/E35-library-asset-migration`; Phase는 `feat/E35/P##-scope`.
- PM은 Phase별 실제 파일 경로, 선행 계약, 동일 baseline SHA, 검증 명령을 확정한 뒤 독립 worktree로 배정한다. 공유 파일은 단일 소유자만 변경한다. 인터페이스 변경 요청은 PM이 조정하며 의존 Phase를 재검증한다.
- 상위 설계 정본은 Purpose & Values, Design Principles, Shared Language, Functional/Perceptual Pattern Inventory, Pattern Systemization, Token Inventory, Library Distribution, Workbench IA, Asset Governance, Migration Strategy이다. 정책을 이 문서에서 재정의하지 않는다.
- Phase 완료는 결과 기반 체크리스트와 실제 증거, spec review 및 quality review를 모두 통과한 상태이다. 미검증은 완료 처리하지 않는다.

## Phase 목록
- [P01: inventory](./P01.inventory.md) — 선행: E34 완료
- [P02: foundation-migration](./P02.foundation-migration.md) — 선행: E35 P01
- [P03: pattern-migration](./P03.pattern-migration.md) — 선행: E35 P01
- [P04: catalog](./P04.catalog.md) — 선행: E35 P01
- [P05: library-integration](./P05.library-integration.md) — 선행: E35 P02,P03,P04

## 상태
- [ ] P01 완료
- [ ] P02 완료
- [ ] P03 완료
- [ ] P04 완료
- [ ] P05 완료
