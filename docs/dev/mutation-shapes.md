# Mutation Shapes

- 상태: 분석 기준 및 Document Lifecycle의 생성/활성화 경계 합의 (2026-12-03); 개별 Mutation 계약은 순차 검토 대상. 구현 승인 아님.
- 근거: [Development Architecture](architecture.md) §§3, 12, 18–22, [Use Case Inventory](use-case-inventory.md), [Product Behavior](../product/behavior.md), [Product Constraints](../product/constraints.md).

## 1. 분석 기준

| 항목 | 분석 책임 |
| --- | --- |
| Read Set | 변경 판단에 필요한 기존 상태 및 참조 데이터 |
| Decision Set | 변경 허용 조건, 해당 Domain 규칙, 변경 범위 및 No-op 판단 |
| Write Set | 실제 변경되는 정본 상태 |
| Atomicity | 부분적으로 반영되어서는 안 되는 논리적 변경 범위 |
| Execution & Follow-up | 변경에 수반되는 저장 및 후속 실행과 그 선후 관계 |
| Failure Handling | 실패 단계별 상태 보존 및 복구 정책 |

Domain의 검증 및 계산 규칙을 중복 정의하지 않는다. 분석 항목은 논리적 계약이며 공통 실행 Framework, 물리 Schema, TypeScript 타입, 함수 시그니처 또는 상태 관리 라이브러리를 확정하지 않는다.

### 1.1. 변경과 실행 경계

- Mutation Atomicity: 논리적으로 하나의 변경으로 보장해야 하는 상태 범위.
- History Transaction: 사용자가 Undo/Redo할 수 있는 의미 있는 편집 단위.
- Persistence Boundary: 실제 브라우저 저장 실행 및 영속화 범위.

세 경계의 일대일 대응을 강제하지 않는다. 메모리 상태 변경의 원자성이 브라우저 저장의 원자성을 보장한다고 가정하지 않는다. History 상태의 변경은 Write Set에서 식별하고 저장 요청 및 실행은 Execution & Follow-up에서 식별한다. Theme Resolution 등의 순수 파생 계산과 선언적 Preview 렌더링을 독립 정본 변경 또는 부수 효과로 취급하지 않는다. 실제 DOM 검사는 Runtime 실행으로 구분한다. 관련 일시적 상태의 정합성 처리는 필요한 변경 및 실행 경계에서 명시한다.

Autosave는 기존 Product Behavior §5.1의 500ms debounce 정책을 유지한다. 마지막 저장 대상 변경 이후 추가 변경이 없을 때 저장을 실행하며 명시적 Save 및 문서 전환은 해당 대기 시간을 생략한다. History Transaction과 저장 호출 횟수를 동일시하지 않는다.

### 1.2. No-op 및 실패

의미 있는 상태 변경 여부를 Decision Set에서 판단한다. 기존 상태와 동일한 변경은 No-op으로 처리하며 해당 요청 자체로 History를 추가하거나 신규 저장을 요청하거나 불필요한 파생 결과 무효화를 발생시키지 않는다. 기존 저장 대기 및 오류 상태는 유지한다.

최종 표현값이 같아도 명시적 Override 또는 참조 관계가 변경되면 의미 있는 변경으로 처리한다. 구조적 제약 위반은 No-op이 아닌 거부로 구분하고 기존 상태를 보존한다. Applied / No-op / Rejected는 분석상 결과 구분이며 공통 Result 타입 또는 비동기 저장 완료 계약의 확정이 아니다.

## 2. Document Lifecycle

### 2.1. 생성과 활성화의 실행 경계 (합의, 2026-12-03)

| Mutation | 책임 |
| --- | --- |
| CreateDocument | 신규 문서 생성 및 저장 |
| DuplicateDocument | 독립 문서 복제 및 저장 |
| OpenDocument | 활성 작업 문서 전환 |
| CloseDocument | 활성 작업 문서 해제 |

생성 및 복제는 활성화를 포함하지 않는다. UI는 사용자 행동에 따라 기존 Mutation을 조합한다. 새 문서 만들기는 CreateDocument → OpenDocument, 복제 후 열기는 DuplicateDocument → OpenDocument, 복제만 요청한 경우에는 DuplicateDocument를 실행한다. 생성 또는 복제에 성공한 뒤 OpenDocument가 실패하거나 취소된 경우에도 생성된 문서를 유지한다. 문서 전환은 기존 Product Behavior §5.4를 따른다. 복합 실행 전체를 하나의 원자적 Mutation으로 간주하지 않는다.

개별 Mutation의 상세 변경 및 실패 처리, Identity, 참조, History, 저장 실행 계약은 후속 합의 대상으로 유지한다.

## 3. 후속 검토 순서

Use Case Inventory의 25개 Mutation을 Document Lifecycle, Theme Authoring, Composition Authoring, Evaluation, History 및 Portability 순으로 분석한다. 개별 계약 및 미확정 제품 정책은 사용자와 합의 후 반영한다. State Ownership, Application Public API 및 Runtime의 상세 계약은 후속 정본에서 결정한다.
