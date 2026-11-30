# Epic E34: Portfolio-first Library Vertical Slice

## 목표
- Portfolio Public의 Project List/Detail에 필요한 범용 표현 자산이 독립 Package로 검증되고 실제 Next.js 소비가 가능하다. 최소 검증 Surface에서 F-02/F-03 및 대표 Specimen 계약이 확인된다.

## 배경 / 맥락
### 현재 상태
- 기존 설계는 합의된 상위 정책이며 구현 검증은 미수행이다. 기준은 Design Handoff 및 Migration Strategy, Portfolio Public 설계이다.
### 문제
- Portfolio-first Library Vertical Slice의 결과를 독립적으로 검증하고 후속 작업에 전달할 실행 경계가 필요하다.

## 특이점
- 상태: 리뷰 전 계획. 코드 구현 및 merge/publish 승인 아님.
- 선행 조건: E33 완료.
- 브랜치: `epic/E34-portfolio-library-slice`; Phase는 `feat/E34/P##-scope`.
- PM은 Phase별 실제 파일 경로, 선행 계약, 동일 baseline SHA, 검증 명령을 확정한 뒤 독립 worktree로 배정한다. 공유 파일은 단일 소유자만 변경한다. 인터페이스 변경 요청은 PM이 조정하며 의존 Phase를 재검증한다.
- 상위 설계 정본은 Purpose & Values, Design Principles, Shared Language, Functional/Perceptual Pattern Inventory, Pattern Systemization, Token Inventory, Library Distribution, Workbench IA, Asset Governance, Migration Strategy이다. 정책을 이 문서에서 재정의하지 않는다.
- Phase 완료는 결과 기반 체크리스트와 실제 증거, spec review 및 quality review를 모두 통과한 상태이다. 미검증은 완료 처리하지 않는다.

## Phase 목록
- [P01: contract-freeze](./P01.contract-freeze.md) — 선행: E33 완료
- [P02: foundation-resolver](./P02.foundation-resolver.md) — 선행: E34 P01
- [P03: recipe-presentation](./P03.recipe-presentation.md) — 선행: E34 P01
- [P04: layout-content](./P04.layout-content.md) — 선행: E34 P01
- [P05: preview-inspector](./P05.preview-inspector.md) — 선행: E34 P01
- [P06: package-export](./P06.package-export.md) — 선행: E34 P02,P03,P04
- [P07: specimen-integration](./P07.specimen-integration.md) — 선행: E34 P02,P03,P04,P05,P06
- [P08: portfolio-consumer](./P08.portfolio-consumer.md) — 선행: E34 P06,P07

## 상태
- [ ] P01 완료
- [ ] P02 완료
- [ ] P03 완료
- [ ] P04 완료
- [ ] P05 완료
- [ ] P06 완료
- [ ] P07 완료
- [ ] P08 완료
