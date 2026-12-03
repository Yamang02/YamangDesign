# Mutation Shapes

- 상태: 분석 기준, Document Lifecycle 및 Theme Authoring의 12개 Mutation 계약 확정 (2026-12-03); 나머지 Mutation 계약은 순차 검토 대상. 구현 승인 아님.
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

### 2.2. CreateDocument (합의, 2026-12-03)

| 항목 | 계약 |
| --- | --- |
| Read Set | 문서 종류, 초기 구성, 필요한 참조 자산 및 기존 문서 Identity |
| Decision Set | 문서 종류별 초기 구성과 구조적 유효성 검증, 신규 Document ID 부여 |
| Write Set | 신규 Document |
| Atomicity | 완전한 초기 구조를 가진 문서 하나의 생성 |
| Execution & Follow-up | Debounce 없이 즉시 영속 저장; 성공 후 생성 완료 |
| Failure Handling | 저장 실패 시 생성 성공으로 처리하지 않으며 기존 문서를 보존 |

Theme은 초기 Theme 구성, Composition은 Root Container를 포함한다. 생성 자체는 History에 기록하지 않는다. 활성화는 §2.1을 따른다. 구체적인 초기 구성 및 Library 전달의 복합 실행 계약은 후속 설계에서 결정한다.

### 2.3. RenameDocument (합의, 2026-12-03)

| 항목 | 계약 |
| --- | --- |
| Read Set | 대상 문서, 기존 이름, 요청 이름 |
| Decision Set | 이름 유효성 및 No-op 판단; 이름 중복 허용 |
| Write Set | 대상 문서 이름 |
| Atomicity | 단일 문서 Metadata 변경 |
| Execution & Follow-up | 변경 저장 |
| Failure Handling | 유효하지 않은 이름은 거부하고 저장 실패는 명시적으로 표시 |

문서 ID 및 참조 관계를 유지한다. 이름은 Identity가 아니며 유일성을 요구하지 않는다. 이름 변경은 Document Lifecycle의 Metadata 변경으로 취급하고 편집 History에 기록하지 않는다. 이름 유효성의 상세 규칙 및 저장 실행 정합성은 후속 계약에서 결정한다.

### 2.4. DuplicateDocument (합의, 2026-12-03)

| 항목 | 계약 |
| --- | --- |
| Read Set | 원본 문서의 현재 작업 내용, 내부 및 외부 참조, Composition에 귀속된 A/B 비교 조건 |
| Decision Set | 원본의 구조적 유효성 검증 및 신규 Identity 부여 |
| Write Set | 독립적인 신규 Document 및 해당 Composition의 평가 설정 |
| Atomicity | 복제본 전체의 논리적 생성; 내부 참조 정합성 유지 |
| Execution & Follow-up | Debounce 없이 즉시 영속 저장; 성공 후 복제 완료 |
| Failure Handling | 원본 보존; 불완전한 복제본을 성공으로 처리하지 않음 |

| 복제 대상 | 처리 |
| --- | --- |
| Document ID | 신규 부여 |
| 이름 | 원본 이름 (복사본)을 기본 이름으로 제공; 중복 허용 |
| Theme 구성 / Composition 구조 | 현재 작업 상태 복제 |
| Block ID | 신규 부여 |
| 문서 내부 Block 참조 | 신규 ID 기준으로 갱신 |
| 외부 Theme Document 및 Library Asset 참조 | 유지 |
| A/B 비교 조건 | 복제 |
| History / Selection / 일시적 UI 상태 | 복제하지 않음 |

활성 문서의 복제 원본은 마지막 영속 저장본이 아닌 현재 작업 상태다. 복제 자체는 History에 기록하지 않는다. 활성화는 §2.1을 따른다. 평가 설정의 물리 저장 범위, 저장 원자성의 구현 및 ID 생성 방식은 후속 설계에서 결정한다.

### 2.5. DeleteDocument (합의, 2026-12-03)

| 항목 | 계약 |
| --- | --- |
| Read Set | 대상 문서, 참조 관계, 활성 문서 및 저장 상태 |
| Decision Set | 명시적 삭제 확인; 참조 영향 안내; 활성 여부 및 저장 실행 확인 |
| Write Set | 대상 문서 제거; 활성 대상이면 활성 문서 해제 및 해당 History 초기화 |
| Atomicity | 영속 삭제 성공 후 문서 제거와 관련 활성 상태를 논리적으로 일관되게 반영 |
| Execution & Follow-up | 대기 저장 무효화, 진행 중 저장과 삭제의 순서 보장, 영속 삭제, 관련 평가 재해석 |
| Failure Handling | 삭제 실패 또는 취소 시 기존 문서 및 작업 상태 보존; 필요한 저장 실행 정합성 유지 |

Theme 삭제는 기존 Composition의 참조를 유지하는 Preserve Reference 정책을 따른다. 참조 중인 Composition의 존재만으로 삭제를 차단하지 않는다. 삭제 확인 과정에서 영향을 안내하고, 삭제 후 누락된 참조는 Unresolved Reference로 표시한다. 자동 참조 교체 및 Cascade 삭제는 하지 않는다. 활성 문서 삭제 성공 시 다른 문서를 임의로 열지 않는다. 삭제는 편집 History에 기록하지 않는다. 휴지통 및 삭제 복구는 초기 범위에서 제외한다.

삭제 이후 지연된 저장이 삭제 문서를 다시 생성하지 않도록 보장한다. 구체적인 저장 취소, 실패 후 저장 재개 및 동시성 제어는 Runtime 설계에서 결정한다.

Document Lifecycle은 디자인 자산의 편집 및 평가를 지원하는 보조 기능으로 유지한다. 필요한 문서 보존 및 변경 정합성에 집중하며 별도의 고도화된 문서 관리 기능을 선제 설계하지 않는다.

### 2.6. OpenDocument (합의, 2026-12-03)

| 항목 | 계약 |
| --- | --- |
| Read Set | 대상 문서, 현재 활성 문서, 저장 상태 및 History |
| Decision Set | 대상 문서 유효성 및 전환 가능 여부; 동일 문서 요청은 No-op |
| Write Set | 활성 문서 및 관련 작업 상태; 전환 완료 시 History 초기화 |
| Atomicity | 대상 문서 복원과 현재 문서의 저장 정합성이 확보된 뒤 활성 작업 맥락을 전환 |
| Execution & Follow-up | 현재 문서의 대기 저장 즉시 실행 또는 진행 저장 완료 확인; 대상 복원 및 평가/Selection 정합성 처리 |
| Failure Handling | 실패 또는 취소 시 기존 활성 작업 맥락 유지; 저장 실패는 Retry / Discard / Cancel 정책 적용 |

### 2.7. CloseDocument (합의, 2026-12-03)

| 항목 | 계약 |
| --- | --- |
| Read Set | 현재 활성 문서, 저장 상태 및 History |
| Decision Set | 종료 가능 여부; 활성 문서가 없으면 No-op |
| Write Set | 활성 문서 해제 및 관련 작업 상태 정리; 종료 완료 시 History 초기화 |
| Atomicity | 저장 정합성이 확보된 뒤 활성 작업 맥락 종료 |
| Execution & Follow-up | 현재 문서의 대기 저장 즉시 실행 또는 진행 저장 완료 확인; 일시적 작업 상태 정리 |
| Failure Handling | 저장 실패는 Retry / Discard / Cancel 정책 적용; 종료 실패 또는 취소 시 작업 맥락 유지 |

### 2.8. 공통 전환 계약 (합의, 2026-12-03)

OpenDocument와 CloseDocument는 Product Behavior §5.4 및 Architecture §21의 저장 정합성 정책을 공유한다. 저장 완료 상태에서는 별도 저장 대기 없이 전환 또는 종료한다. 저장 대기 및 진행 상태에서는 최신 변경의 저장 성공을 확인한다. 명시적 Discard는 기존 정책에 따라 저장되지 않은 변경만 폐기하는 예외 경로다. History 초기화는 실제 전환 또는 종료 완료 시점에 수행한다.

전환 및 종료가 진행되는 동안 추가 편집과 중복 전환 요청의 실행을 제한한다. 별도 전환 Queue 및 복잡한 문서 Session 관리 체계를 선제 도입하지 않는다. 저장 실행 식별, Discard의 지연 저장 무효화 및 구체적 동시성 제어는 Runtime 설계에서 결정한다.

## 3. Theme Authoring (확정, 2026-12-03; 위임된 세부 설계 포함)

Product Behavior §§2, 5, 6 및 Architecture §§9–13, 18–19, 22를 정본으로 한다. 기존 정책의 세부 실행 경계는 책임 영역 단위로 구체화한다. 제품 동작, 핵심 Domain 의미, Architecture 원칙 또는 기능 범위에 실질적 영향을 주는 신규 결정은 별도 사용자 합의 대상으로 유지한다.

### 3.1. 공통 변경 계약

각 작업은 대상 Theme Document와 필요한 Library 정의를 읽고 해당 Domain의 순수 규칙을 활용하여 변경 후보를 판단한다. 구조적으로 유효한 변경만 Authoring 정본에 반영한다. 표현 참조 오류는 편집 자체의 거부 조건이 아니며 Resolution 및 Evaluation에서 기존 정책에 따라 진단한다. Library 원본, 다른 사용자 문서 및 Preview 조건은 직접 변경하지 않는다.

의미 있는 확정 편집은 문서 변경과 해당 History 기록이 논리적으로 일치해야 한다. 연속 입력의 기록 경계는 Product Behavior §5.2를 따른다. Autosave를 요청하며 Resolution은 변경된 문서 및 평가 조건을 입력으로 사용하는 순수 계산으로 유지한다. Preview는 선언적으로 결과를 소비한다. 저장 실패는 정상적인 편집을 되돌리지 않고 저장 실패 상태를 제공한다. 거부된 변경과 No-op은 §1.2를 따른다. 공통 실행 Framework를 요구하지 않는다.

### 3.2. 개별 Mutation Shapes

아래 표의 각 작업은 §3.1의 공통 Read/Decision/Write 및 실패 계약을 함께 적용한다. History 변경은 의미 있는 확정 편집에 한정하여 공통 Write Set에 포함한다.

| Mutation | Read Set | Decision Set | Write Set | Atomicity |
| --- | --- | --- | --- | --- |
| ApplyThemePreset | 현재 구성, 대상 Preset 정의 및 적용 범위, 명시적 설정과 Override | 전체/부분 교체, 권장 설정 충돌 및 명시적 선택 우선 정책 | 대상 Preset 구성 및 필요한 참조, 해당 범위의 기존 구성; 전체 적용 시 Base Preset 참조 | 전체 적용 결과 하나; 기존 Override 보존 |
| ChangeThemeConfiguration | 현재 Foundation 구성, 요청 설정, 관련 Foundation 정의 및 권장 구성 | 대상 축의 선택/직접 구성 유효성, 권장 설정 우선순위 | 지정된 Foundation 구성 및 그 변경에 필요한 권장 구성 입력 | 명시적 변경과 그에 수반되는 권장 구성 변경 전체 |
| ChangeSemanticMapping | 현재 Mapping, Semantic Token 정의 및 참조 대상 | Mapping 대상 및 구조 검증, 표현 참조 진단 구분 | 지정 Semantic Mapping | 요청된 Mapping 변경 전체 |
| ChangeModeConfiguration | 대상 Mode 정의, 현재 Mode별 구성 및 관련 디자인 정의 | 지원 Mode 및 해당 구성의 유효성 | 지정 Mode의 변경 구성 | 해당 Mode의 요청 변경 전체 |
| SetThemeOverride | 현재 Override, 대상 Token/설정 정의 및 요청 값 | 허용된 Override 대상과 값 구조 검증 | 지정 명시적 Override | 요청된 Override 변경 전체 |
| ResetThemeConfiguration | 현재 구성, Reset 범위, 현재 Base Preset 및 관련 기본 정의 | Value/Section/Theme 또는 대상 Mode 설정의 기존 Reset 정책, 전체 Theme 확인 | 지정 범위의 구성 및 제거 대상 Override | 지정 범위 초기화 전체 |

| Mutation | Execution & Follow-up | Failure Handling |
| --- | --- | --- |
| ApplyThemePreset | 공통 실행; 전체 또는 부분 적용 한 번을 History 1 Transaction으로 기록 | 구조 위반 거부; 적용 후 발생한 표현 참조 오류는 보존 및 진단 |
| ChangeThemeConfiguration | 공통 실행; 연속 입력은 기존 History 병합 정책 적용 | 구조 위반 거부; 기존 Mapping 및 Override를 임의 제거하거나 치환하지 않음 |
| ChangeSemanticMapping | 공통 실행 | 구조 위반 거부; 표현 참조 오류는 보존 및 진단 |
| ChangeModeConfiguration | 공통 실행; 해당 Mode 정의의 변경만 반영 | 구조 위반 거부; 다른 Mode 및 Preview 선택 조건 유지 |
| SetThemeOverride | 공통 실행 | 구조 위반 거부; 표현 참조 오류는 보존 및 진단 |
| ResetThemeConfiguration | 공통 실행; Reset 1회는 History 1 Transaction | 취소 또는 구조 위반 시 기존 구성 유지; 필요한 Base Preset을 확인할 수 없는 Reset은 임의 기본값 치환 없이 실패 사유 제공 |

### 3.3. 구성 및 적용의 세부 원칙

Preset의 직접 교체 범위와 부수적인 권장 구성 범위를 구분한다. 명시적 선택과 권장 구성을 해석 시 구분할 수 있어야 한다. 동일 수준 권장 구성의 마지막 적용 우선 규칙은 결정적인 해석 입력으로 표현한다. 범용 deep merge 및 적용 이력 엔진은 도입하지 않는다. 실제 자료구조는 후속 설계 대상이다.

Mode 정의 변경은 현재 Preview의 Mode 선택을 변경하지 않는다. Override는 명시적 변경으로 유지하고 제거는 Reset 계약을 사용한다. Reset Value는 해당 명시적 변경을 제거한다. Reset Section/Theme은 현재 Base Preset 기준으로 지정 범위를 초기화하고 범위 내 Override를 제거한다. 범위 밖 설정, Document ID 및 이름을 보존한다. Mode 설정 초기화는 해당 Mode의 변경 설정에 한정한다. Mode별 Override의 상세 표현 및 지원 범위는 기존 Mode 정책의 후속 설계 대상으로 유지한다.

### 3.4. Base Preset 참조 (합의, 2026-12-03)

Base Preset은 Library의 Theme Preset Identity를 참조한다. 적용 당시 Preset 구성을 별도의 Snapshot으로 중복 보존하지 않는다. Library 정의 변경 시 해당 Preset을 참조하는 Theme Document의 상속값이 변경될 수 있다. 사용자 명시적 구성 및 Override의 우선순위는 유지한다.

전체 Theme Preset 적용 시 Base Preset 참조를 교체하고 전체 Theme 구성 교체 정책을 적용한다. 부분 Preset 적용 시 Base Preset 참조를 유지한다. Reset Section/Theme은 현재 Base Preset 정의를 기준으로 해당 범위의 명시적 변경을 초기화한다. Reset Value는 해당 명시적 변경의 제거로 처리한다. Base Preset이 누락된 경우 참조를 임의 교체하지 않으며 해당 정의가 필요한 Reset의 실패 사유를 제공한다.

Preset 버전별 Snapshot, 독립 Preset 버전 관리 시스템 및 복구 시스템은 도입하지 않는다. 참조의 물리 표현, API 및 상태 관리 구현은 후속 설계 대상으로 유지한다.

## 4. 후속 검토 순서

Use Case Inventory의 25개 Mutation을 Document Lifecycle, Theme Authoring, Composition Authoring, Evaluation, History 및 Portability 순으로 분석한다. 개별 계약 및 미확정 제품 정책은 사용자와 합의 후 반영한다. State Ownership, Application Public API 및 Runtime의 상세 계약은 후속 정본에서 결정한다.
