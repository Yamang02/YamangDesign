# Epic E36: Workbench Experience

## 목표
- 확정된 Home/Library/Workbench/Research 탐색과 Theme Studio 및 Playground의 편집·검증 경험이 제공된다.

## 배경 / 맥락
### 현재 상태
- 기존 설계는 합의된 상위 정책이며 구현 검증은 미수행이다. 기준은 Design Handoff 및 Migration Strategy, Portfolio Public 설계이다.
### 문제
- Workbench Experience의 결과를 독립적으로 검증하고 후속 작업에 전달할 실행 경계가 필요하다.

## 특이점
- 상태: 리뷰 전 계획. 코드 구현 및 merge/publish 승인 아님.
- 선행 조건: E34 완료; E35/E37과 공유 파일 변경은 PM 조정.
- 브랜치: `epic/E36-workbench-experience`; Phase는 `feat/E36/P##-scope`.
- PM은 Phase별 실제 파일 경로, 선행 계약, 동일 baseline SHA, 검증 명령을 확정한 뒤 독립 worktree로 배정한다. 공유 파일은 단일 소유자만 변경한다. 인터페이스 변경 요청은 PM이 조정하며 의존 Phase를 재검증한다.
- 상위 설계 정본은 Purpose & Values, Design Principles, Shared Language, Functional/Perceptual Pattern Inventory, Pattern Systemization, Token Inventory, Library Distribution, Workbench IA, Asset Governance, Migration Strategy이다. 정책을 이 문서에서 재정의하지 않는다.
- Phase 완료는 결과 기반 체크리스트와 실제 증거, spec review 및 quality review를 모두 통과한 상태이다. 미검증은 완료 처리하지 않는다.

## Phase 목록
- [P01: surface-contract](./P01.surface-contract.md) — 선행: E34 완료
- [P02: shell-navigation](./P02.shell-navigation.md) — 선행: E36 P01
- [P03: theme-studio](./P03.theme-studio.md) — 선행: E36 P01
- [P04: playground](./P04.playground.md) — 선행: E36 P01
- [P05: shared-surface](./P05.shared-surface.md) — 선행: E36 P01
- [P06: workbench-integration](./P06.workbench-integration.md) — 선행: E36 P02,P03,P04,P05

## 상태
- [ ] P01 완료
- [ ] P02 완료
- [ ] P03 완료
- [ ] P04 완료
- [ ] P05 완료
- [ ] P06 완료
