# Application Public API

- 상태: 34개 작업의 논리적 공개 입력/결과/실패 계약 확정 (2026-12-04; 위임된 세부 설계). 구체적 TypeScript 선언, 물리 모듈, Runtime 구현 및 Production 구현 승인 아님.
- 근거: [Development Architecture](architecture.md) §§1–3, 7, 12, 17–29; [Use Case Inventory](use-case-inventory.md); [Mutation Shapes](mutation-shapes.md); [State Ownership](state-ownership.md); [Product Behavior](../product/behavior.md); [Product Constraints](../product/constraints.md); [Workbench Surface Contract](../plans/2026-12-02-workbench-surface-contract-design.md).

## 1. 공개 경계

Presentation의 의미 있는 사용자 행동은 목적별 명시적 Application 함수로 요청한다. 작업 이름은 Inventory의 PascalCase 식별자를 사용하며 TypeScript 함수의 표기는 lowerCamelCase를 기본으로 한다. 책임 영역은 논리적 분류이며 단일 전역 API 객체 또는 영역별 namespace/Package를 강제하지 않는다.

- 입력은 해당 작업에 필요한 대상 Identity와 허용된 변경 값으로 구성한다. 호출자가 전달한 객체 전체를 검증 없이 정본에 반영하지 않는다.
- 문서, Block, Scope 등 대상을 명시한다. 편집 작업은 활성 문서와 요청 대상 및 작업 맥락이 일치하는지 확인한다. Lifecycle과 읽기 작업은 계약에 허용된 비활성 문서도 대상으로 할 수 있다.
- 공개 읽기 값은 읽기 전용 관점으로 제공한다. 객체 참조를 통한 정본 변경, 공개 Store setter, 범용 Document Patch/path 변경 API, arbitrary callback 및 Command/Event Bus를 금지한다.
- 검증과 순수 계산은 해당 Domain의 공개 계약을 재사용한다. API에서 Domain 규칙을 다시 정의하지 않는다.
- 실행 의미를 렌더링이나 effect에 결합하지 않는다. 동기 메모리 변경은 즉시 결과를 반환할 수 있고 외부 실행이 필요한 작업은 비동기 완료 결과를 제공한다. 모든 작업에 Promise 또는 공통 실행 인터페이스를 강제하지 않는다.
- 공개 계약은 React component/ref, DOM node, IndexedDB transaction, Store instance 및 Infrastructure 구현 세부사항을 입력/출력으로 요구하지 않는다.
- Design Library의 외부 소비 API와 Workbench의 Application API를 구분한다. Library는 Workbench 실행 상태에 의존하지 않는다. 승인된 Research Lab 면제는 유지한다.

이 문서의 타입 명칭은 논리적 데이터 계약을 나타낸다. 공통 Schema, 상속 계층, Generic Repository 및 범용 Result Framework를 요구하지 않는다.

## 2. 입력, 결과 및 실패의 공통 의미

### 2.1. 대상 및 변경 입력

| 논리 계약 | 필요한 의미 |
| --- | --- |
| DocumentId | 종류와 Identity의 유효성 및 대상 문서 식별 |
| BlockId | 지정 Composition 안의 Block 식별 |
| AssetRef / PresetRef | 해당 종류의 Library 정의 식별; 임의 객체 복제로 정의를 대체하지 않음 |
| ThemeSource | Library Theme 또는 사용자 Theme Document 참조를 구분 |
| ScopeRef | 평가 맥락 및 표현 Scope 식별; A/B 측 구분 포함 |
| Placement | 목적 부모, 자식 목록/Slot, 순서 기준점 및 위치를 모호하지 않게 표현 |
| TypedChange | 대상 설정의 종류와 허용된 변경 의미를 명시하는 작업별 입력 |
| EditContext | 연속 입력, 대상 일치 및 오래된 요청을 식별하는 필요한 편집 맥락 |

이름 변경은 공백만 있는 이름을 거부하고 이름 중복을 허용한다. Identity 생성 및 내부 참조 갱신은 Application/Domain의 책임이다. 신규 생성 입력은 호출자가 생성한 영속 ID를 그대로 신뢰하지 않는다. ID의 형식, 정확한 타입 필드, 길이 제한의 필요성은 Domain/Physical 설계에서 확정한다.

Block 이동 및 삽입은 위치를 해석할 수 있는 명시적 Placement를 사용한다. 최종 구조에서의 위치 의미를 Mutation Shapes §4.3에 따라 일관되게 정의한다. 구조 변경이 필요한 대상 목록은 비어 있지 않아야 하며 중복/조상 선택 정규화 및 존재 여부를 검증한다. 변경 입력은 해당 작업에 허용된 축, 값, 종류 및 변경 범위를 표현하며 임의 JSON Patch 또는 범용 경로 갱신을 허용하지 않는다.

### 2.2. 결과

| 논리 결과 | 의미 |
| --- | --- |
| Applied | 해당 Mutation의 합의된 완료 경계까지 정상 반영됨 |
| No-op | 대상이 동일하거나 변경할 내용이 없어 작업 상태가 바뀌지 않음 |
| Rejected | 예상 가능한 검증/실행 실패로 해당 완료 경계에 도달하지 못함 |
| Cancelled | 사용자가 확인, 충돌 선택 또는 진행 중인 전환을 취소함 |
| Decision Required | 기존 계약에 따른 사용자 선택을 기다리는 중간 결과; 아직 작업 완료 아님 |

모든 작업이 위 결과를 전부 지원한다는 뜻은 아니다. 예상 가능한 실패를 표현하는 Result는 필요에 따라 사용하며 모든 순수 함수나 단순 조회를 동일 래퍼로 감싸지 않는다. Applied는 일반 Authoring 편집에서는 문서 및 History의 논리적 반영을 의미하며 Autosave 성공을 보장하지 않는다. Create/Duplicate/Delete/Import의 Applied는 영속 실행 성공을 포함한다. Open/Close는 저장 및 실제 전환/종료 완료를 포함한다. Rename은 활성 문서의 확정 Metadata 변경 후 저장 상태를 별도로 제공하며 비활성 문서의 변경은 현재 편집 정본을 생성하지 않고 영속 기록 변경 성공을 완료 경계로 삼는다.

변경 결과에는 호출자가 후속 처리에 필요한 대상 ID, 변경 여부, 신규/제거된 Block 등 작업별 정보만 제공한다. 최신 상태는 소유자의 읽기 계약으로 소비한다. 결과 객체 전체를 복제하여 별도의 Presentation 정본을 만들지 않는다. 저장 진행, History 기록 및 평가 진단은 각각 해당 소유자의 읽기 상태로 구분한다.

### 2.3. 실패 및 사용자 결정

| 실패/중간 상태 | 처리 원칙 |
| --- | --- |
| 대상 없음/종류 불일치/작업 맥락 불일치 | 현재 상태 유지, 원인 식별 |
| 유효하지 않은 입력/구조 위반 | 해당 전체 변경 거부 |
| 실행 중 충돌 | 중복/추가 변경을 기존 Lifecycle 및 Runtime 제한 정책에 따라 거부 또는 보류 |
| 저장/파일/외부 실행 실패 | 실패한 실행 및 대상 식별; 기존 계약에 따라 편집 내용 보존 또는 영속 변경 미완료 |
| 표현 참조 오류 | 구조적으로 유효한 편집/Import/평가 조건 변경을 허용하고 Evaluation 진단과 구분 |
| 확인/복구 선택 필요 | 해당 작업과 대상에 귀속된 결정 맥락을 반환하고 명시적 선택을 받음 |
| 취소 | 작업별 보존 정책 적용; 성공으로 간주하지 않음 |

예측 가능한 오류는 안정적으로 구분할 수 있는 실패 종류, 관련 대상, 필요한 경우 필드/제약 식별 및 복구 정보를 제공한다. Presentation은 오류 문자열을 파싱하여 실행 정책을 추론하지 않는다. 상세 오류 코드와 타입은 Runtime/Domain 상세 설계에서 결정한다. 예상하지 못한 오류는 Architecture §12의 실제 처리 경계에서 catch하며 임의 정상 결과로 변환하지 않는다. Error/Warning/Recommendation 진단과 Mutation의 거부 사유는 동일 개념으로 취급하지 않는다.

확인 및 복구는 기존 작업의 초기 요청과 결정 응답 계약으로 제공한다. Decision Required 결과는 해당 진행 작업, 대상 및 확인한 변경 내용에 결합한다. 응답 시 맥락이 변경됐으면 재검증하고 이전 확인을 임의 재사용하지 않는다. 별도 Use Case ID, 범용 continuation 엔진 또는 UI callback 전달을 도입하지 않는다. 결정 응답의 실제 표현 및 중간 실행 상태는 Runtime에서 확정한다.

## 3. Catalog — 2 Query

| 작업 | 입력 | 읽기 결과/실패 |
| --- | --- | --- |
| ListAssets | 자산 종류, 검색어, 허용 Filter/정렬 조건 | 공개 정책을 적용한 자산 요약 목록; 조건 오류 구분; 일치 없음은 빈 목록 |
| GetAsset | 자산 종류 및 ID/참조 | 읽기 전용 정의 및 metadata/공개 계약; 존재하지 않거나 접근 불가한 자산 구분 |

Catalog는 기존 자산 정의 및 Governance에서 파생된다. 검색/필터/정렬로 원본을 변경하지 않는다. 기본적으로 Repository에 정의된 자산을 대상으로 하며 범용 원격 검색/페이지네이션 인프라를 추가하지 않는다.

## 4. Document Lifecycle — 6 Mutation, 2 Query

| 작업 | 입력 | 정상 결과 및 완료 경계 |
| --- | --- | --- |
| ListDocuments | 선택적 문서 종류 및 목록 조건 | 읽기 전용 문서 요약 목록; 현재 확정 상태 우선 |
| GetDocument | DocumentId | 종류별 읽기 전용 확정 문서 및 필요한 귀속 평가 설정; 비활성 문서는 영속 기록에서 조회 |
| CreateDocument | 문서 종류, 이름, 종류별 초기 구성 또는 명시적 Library 초기 자산 | 신규 DocumentId; 완전한 초기 문서 영속 저장 성공; 활성화하지 않음 |
| RenameDocument | DocumentId, 새 이름 | 대상 ID 및 변경 여부; §2.2 저장 경계 |
| DuplicateDocument | 원본 DocumentId, 선택적 이름 | 신규 DocumentId; 복제 및 영속 저장 성공; 활성화하지 않음 |
| DeleteDocument | DocumentId, 해당 작업의 명시적 확인 응답 | 삭제된 ID, 활성 해제 여부; 영속 삭제 성공 |
| OpenDocument | 대상 DocumentId, 필요한 전환 결정 응답 | 실제 활성화된 ID; 기존 문서 저장/전환 계약 완료 |
| CloseDocument | 현재 활성 문서에 대한 명시적 대상 확인, 필요한 전환 결정 응답 | 실제 종료된 ID 또는 활성 문서가 없다는 No-op; 종료 계약 완료 |

목록과 조회는 외부 읽기가 필요한 경우 비동기 실행을 허용하며 로딩/실패와 빈 결과를 구분한다. 생성/복제의 이름 기본값 및 Identity 처리는 Mutation Shapes §§2.2–2.4를 따른다. Delete의 확인 전에는 영향받는 참조 문서와 활성 여부 등 결정에 필요한 정보를 제공한다. 삭제 후 참조는 보존하며 다른 문서를 자동으로 열지 않는다.

Open/Close의 저장 실패는 Retry/Discard/Cancel 결정 맥락으로 처리한다. 실제 완료 전에는 기존 활성 문서 및 History를 유지한다. 동일 문서 Open 및 활성 문서 없는 Close는 No-op이다. Create/Duplicate 성공 후 별도의 Open 실패가 이전 생성/복제를 되돌리지 않는다.

## 5. Theme Authoring — 6 Mutation

모든 작업은 대상 Theme Document 및 필요한 편집 맥락을 입력받는다. Applied/No-op 결과는 문서 ID와 해당 변경 범위를 식별한다. History와 Autosave는 내부 실행 책임이다. 구체적인 값 표현은 소유 Domain의 공개 모델로 확정한다.

| 작업 | 추가 입력 | 변경 계약 |
| --- | --- | --- |
| ApplyThemePreset | PresetRef 및 허용 적용 범위/대상 표현 축 | 전체/부분 Preset 적용; 기존 Override 보존; 전체 적용 시 Base Preset 참조 교체 |
| ChangeThemeConfiguration | Foundation/표현 축을 식별하는 종류별 선택 또는 직접 구성 입력 | 지정 축의 명시적 구성 및 필요한 권장 구성 변경 |
| ChangeSemanticMapping | Semantic Token 식별 및 해당 Mapping 값/참조 | 지정 Mapping 변경 |
| ChangeModeConfiguration | Mode 식별, 해당 Mode의 허용된 구성 변경 | 지정 Mode 정의 변경 |
| SetThemeOverride | 허용된 대상 Token/설정 식별 및 명시적 값 | 해당 Override 설정; 최종 해석값 직접 저장 금지 |
| ResetThemeConfiguration | Value/Section/Theme/해당 Mode의 초기화 대상 및 필요한 전체 Theme 확인 | 기존 Reset 범위별 정책; 지정 범위 외 및 문서 Identity 유지 |

개별 Preset 및 설정 유형에 대한 신규 Use Case는 추가하지 않는다. 전체 Theme Reset만 확인을 요구하는 기존 정책을 유지한다. Base Preset Reference 누락 시 필요한 Reset의 실패 사유를 제공한다. 표현 참조 오류는 변경 자체의 실패로 일괄 취급하지 않는다. 변경에 필요한 구조 및 명시적 선택 검증은 Mutation Shapes §3을 따른다.

## 6. Composition Authoring — 8 Mutation

모든 작업은 대상 Composition Document 및 필요한 편집 맥락을 입력받는다. 단일 및 복수 대상은 동일 작업 계약을 활용한다. 전체 변경의 구조적 유효성을 검증한다.

| 작업 | 추가 입력 | 정상 결과의 작업별 정보 |
| --- | --- | --- |
| AddBlocks | 신규 Block 구성 목록 및 Placement | 추가된 최상위 Block ID; 필요한 신규 Identity |
| ChangeBlockConfiguration | 대상 Block ID 목록/개별 대상, 허용된 속성 및 Layout 변경 | 변경된 Block ID; 구조/Identity 유지 |
| ChangeBlockVariant | 대상 UiPatternBlock ID, Variant Preset 또는 Axis별 허용 변경 | 변경된 Block ID; 구조/Identity 유지 |
| MoveBlocks | 대상 Block ID 목록, 목적 Placement | 정규화된 이동 대상 및 변경 여부 |
| DuplicateBlocks | 대상 Block ID 목록 | 신규 최상위 복제 ID 및 필요한 원본-복제 대응 |
| DeleteBlocks | 대상 Block ID 목록 | 삭제 대상 및 제거된 하위 ID |
| WrapBlocks | 대상 Block ID 목록, 허용된 신규 Container 구성 | 신규 Container ID 및 기존 자식 ID |
| UnwrapBlocks | 대상 Container ID 목록 | 제거된 Container ID 및 상위로 이동한 자식 ID |

Placement 및 대상 정규화, 복제 참조 갱신, Root/Slot/순환/연속 범위 검증과 실패 처리는 Mutation Shapes §4를 따른다. ChangeBlockConfiguration은 기존 Block 구조의 임의 교체 API가 아니다. ChangeBlockVariant는 Recipe의 계약을 활용한다. 대상별 변경 입력을 조합하는 경우 전체 후보가 유효해야 한다. Selection을 정본 변경 입력이나 History 항목으로 포함하지 않는다. 작업별 결과 정보는 Presentation이 성공 후 해당 Selection 정책을 적용하는 데 사용한다.

DnD, 메뉴, 키보드는 동일 MoveBlocks 및 관련 작업 계약을 소비한다. 별도의 Action 판단 Query를 추가하지 않고 기존 공개 순수 검증 규칙을 활용하며 최종 Application 검증을 생략하지 않는다.

## 7. Evaluation — 2 Mutation, 1 Query, 1 Runtime Operation

| 작업 | 입력 | 결과/완료 경계 |
| --- | --- | --- |
| ApplyPreviewTheme | 명시적 ScopeRef 목록 또는 단일 대상, ThemeSource | 변경된 대상 Scope 및 변경 여부; 해석 성공을 적용 완료의 필수 조건으로 간주하지 않음 |
| ChangePreviewCondition | 명시적 ScopeRef 및 Mode/Density/Logical Viewport/Local Override의 허용된 변경 | 변경된 Scope 및 조건; 필요한 귀속 설정 저장 요청 |
| GetEvaluationResult | 대상 ScopeRef 및 현재 평가 입력을 식별하는 정보 | 현재 해석 결과/실패와 진단, 필요한 이전 유효 결과의 표시 정보; 서로 구분된 출처 |
| InspectTarget | ScopeRef, 지정 Specimen/Block/검사 대상의 논리 Identity 및 필요한 검사 범위 | 현재 실제 브라우저 적용값과 비교 결과, 검사 불가/실패의 명시적 결과 |

A/B 명시적 복수 Scope 변경은 전체 조건 변경의 원자성을 유지한다. Shell 또는 다른 Scope에 전파하지 않는다. 평가 결과의 조회는 검사 실행을 암묵적으로 시작하지 않는다. DOM 검사에는 브라우저 실행 경계가 필요하며 실제 DOM handle을 공개 계약에 포함하지 않는다.

현재 Resolution의 순수 입력 조합에는 State Ownership §3.2의 읽기 전용 미확정 후보를 사용할 수 있다. 미확정 입력을 Evaluation의 수정 가능한 정본으로 저장하지 않는다. GetEvaluationResult는 요청한 현재 평가 맥락의 결과를 읽으며 별도 의미 있는 변경을 수행하지 않는다. 일시적인 계산 및 읽기 전용 View 구성은 Use Case를 추가하지 않고 순수 계약을 활용한다. 마지막 유효 Preview의 갱신과 검사 결과의 실행 정합성은 Runtime에서 결정한다. 이전 유효 결과를 현재 해석 성공 또는 Design Export 입력으로 반환하지 않는다.

## 8. History 및 Persistence — 2 Mutation, 1 Runtime Operation

| 작업 | 입력 | 정상 결과/실패 |
| --- | --- | --- |
| UndoEdit | 현재 활성 DocumentId 및 필요한 작업 맥락 | 취소된 Transaction에 대응하는 편집 변경 완료; 변경 범위 식별 |
| RedoEdit | 현재 활성 DocumentId 및 필요한 작업 맥락 | 복원된 Transaction에 대응하는 편집 변경 완료; 변경 범위 식별 |
| SaveDocument | 저장 대상 활성 DocumentId | 실제 저장한 문서 및 저장 대상 변경의 식별, 성공 또는 실패; 더 최신 변경의 존재와 구분 |

Undo/Redo 대상 이력 없음은 변경 없는 결과로 처리한다. 존재하지 않는 문서/맥락 불일치와 구조적 실패를 구분한다. History 항목을 호출자가 전달하거나 임의 위치로 이동시키지 않는다. Undo/Redo는 새 기록을 생성하지 않고 기존 Autosave를 요청한다.

SaveDocument는 확정 문서와 해당 귀속 평가 설정의 보존 계약을 재사용한다. 이미 저장 완료이며 추가 변경이 없다면 불필요한 저장을 실행하지 않아도 된다. 명시적 Save는 기존 debounce 대기 없이 최신 저장 대상의 실행을 요청한다. 결과는 해당 실행에서 실제 영속화한 변경에 대응한다. 현재 저장 필요/진행/실패 상태는 Persistence의 읽기 계약으로 제공한다. Autosave, History 기록 및 병합, Retry/Discard/Cancel의 내부 책임을 독립 공개 Use Case로 추가하지 않는다.

## 9. Portability — 1 Mutation, 2 Runtime Operation

| 작업 | 입력 | 결과/완료 경계 |
| --- | --- | --- |
| ImportDocument | 외부 문서의 명시적 입력 데이터 및 필요한 ID 충돌/교체 확인 응답 | 생성/교체된 DocumentId와 작업 종류; 영속 실행 성공; 표현 참조 진단 별도 |
| ExportDocument | 대상 DocumentId | 현재 확정 문서의 파일 산출 결과 또는 파일 실행 실패 |
| ExportDesign | 명시적 대상 Theme 등 지원되는 디자인 산출 대상, 해석 조건 및 지원 형식 | 현재 확정 입력의 유효한 해석에 기반한 산출 결과 또는 해석/실행 실패 |

파일 입력과 산출 결과는 내용 및 필요한 파일 metadata의 논리 계약으로 표현하고 실제 브라우저 File/Blob/다운로드 처리 방식은 Infrastructure/Runtime에서 결정한다. Import 중간 결과는 파싱/Migration/검증 후 확인이 필요한 충돌과 대상 정보를 제공한다. 확인 전에는 기존 문서를 변경하지 않는다. 외부 파일은 원본 그대로 보존한다. 활성 교체 및 저장 실패 정합성은 Mutation Shapes §7을 따른다.

Document Export는 Composition에 귀속되는 A/B 조건을 포함하고 Theme Definition은 참조 ID로 유지한다. 미확정 입력, History, 평가 결과 및 UI 상태를 포함하지 않는다. Design Export는 이전 유효 Preview나 미확정 Control 후보가 아닌 현재 확정 입력 및 명시적 해석 조건을 사용한다. 로컬 저장 성공은 어느 Export에도 선행 조건이 아니다. 실제 지원 형식 및 Composition 외부 산출물 범위는 추가 승인하지 않는다. 다운로드 요청 전달과 사용자의 실제 파일 저장 완료를 동일한 결과로 단정하지 않는다.

## 10. 공개 읽기 계약과 화면 조합

25개 Mutation, 5개 Query 및 4개 Runtime Operation의 의미는 유지한다. 다음은 해당 소유 상태에 대한 읽기 인터페이스이며 신규 Query ID가 아니다.

| 읽기 상태 | 소유자 | 소비 계약 |
| --- | --- | --- |
| 활성 문서 및 작업 전환 상태 | Application Lifecycle | 활성 ID, 작업 종류, 진행/결정 필요 여부 |
| 현재 확정 문서 및 목록 | Authoring | 최신 읽기 전용 관점; GetDocument/ListDocuments와 정합 |
| 편집 가능 여부 및 Undo/Redo | History 및 Lifecycle | 현재 문서 기준의 파생 가능 여부; 이력 직접 수정 불가 |
| 저장 필요/대기/진행/실패 | Persistence | 실제 저장 대상 및 최신 변경의 대응 상태 |
| Scope 조건/해석/검사 정보 | Evaluation | 현재 평가 맥락과 일치하는 읽기 전용 관점 |
| 미확정 입력, Selection 및 UI Preference | Presentation | 해당 Surface 내부 읽기 및 Action 계약 |

React 화면은 필요한 읽기 값과 갱신을 선언적으로 소비한다. 구독, snapshot identity, selector, React 연결 및 메모리 Store 라이브러리 등 물리 구현은 Runtime/Physical Architecture에서 확정한다. 읽기는 저장, History 기록, 문서 전환 및 외부 검사를 암묵적으로 실행하지 않는다. 순수 계산과 UI 표시는 Application 전역 Store를 요구하지 않는다.

### 10.1. Library 전달

Library 전달은 명시적인 대상 선택 및 구성 값을 입력으로 사용한다. 신규 문서는 CreateDocument의 초기 구성 계약을 활용한 하나의 생성 단위로 반영하고 필요한 OpenDocument를 별도로 실행한다. 기존 문서 반영은 해당 ApplyThemePreset/ChangeThemeConfiguration/AddBlocks 등 승인된 작업의 입력으로 변환한다.

하나의 전달에서 여러 변경 규칙을 적용해야 한다면 Application 내부의 해당 책임 조합 지점에서 전체 변경 후보를 검증하고 하나의 원자적 편집/History 경계로 반영한다. Presentation에서 여러 독립 Mutation을 순차 호출하여 부분 성공을 정상 완료로 표시하지 않는다. 실제로 필요한 조합 계약은 기존 작업의 제한된 도메인 입력으로 표현하거나 해당 책임에 한정된 공개 조합 계약으로 설계하며 별도의 범용 batch/execute/Transfer Use Case ID를 만들지 않는다. 구체적 조합 payload는 실제 자산 종류별 전달 계약을 확정할 때 명시하며 임의 명령 목록을 받지 않는다. 승인된 공개 작업의 입력 범위 확대가 필요하면 Public API First 정책에 따라 검토한다.

### 10.2. 미확정 입력과 사용자 행동의 연결

Control Commit은 대응 Authoring 작업의 명시적 변경 입력을 생성한다. 미확정 후보는 읽기 전용 Preview 계산의 입력이며 저장/Export/History의 정본이 아니다. Save/Export/전환/Undo와 충돌할 때 기존 Commit/Cancel 계약을 먼저 적용한다. 실제 순서 및 미확정 유효하지 않은 입력 처리 절차는 Runtime 설계에서 확정한다. API 결과의 대상 및 변경 범위는 Presentation이 이전 입력 및 Selection의 정합성을 검증하는 데 활용한다.

## 11. 대응 검토 및 후속 범위

| 책임 | Mutation | Query | Runtime Operation |
| --- | ---: | ---: | ---: |
| Catalog | 0 | 2 | 0 |
| Document Lifecycle | 6 | 2 | 0 |
| Theme Authoring | 6 | 0 | 0 |
| Composition Authoring | 8 | 0 | 0 |
| Evaluation | 2 | 1 | 1 |
| History | 2 | 0 | 0 |
| Persistence | 0 | 0 | 1 |
| Portability | 1 | 0 | 2 |
| 합계 | 25 | 5 | 4 |

자율 결정한 세부 정책은 목적별 함수 명명, 명시적 대상 및 편집 맥락, 작업별 결과, 중간 사용자 결정의 작업 귀속, 활성/비활성 Rename 완료 경계, 공백 이름 거부, 읽기 상태의 역할 및 파일 실행 결과의 구분이다. 기존 제품 범위 또는 Architecture 원칙의 확대를 승인하지 않는다.

필수 후속 검증은 34개 작업의 공개 접근, 대상 종류 및 오래된 맥락 검증, 입력의 제한된 의미, 원자적 변경, 실패/No-op/취소/결정 대기 구분, 변경과 저장 성공의 구분, 내부 setter 및 범용 Patch 차단, 읽기 계약의 부수 효과 배제, A/B 격리 및 파일/DOM 경계 독립성이다.

Runtime에서는 저장 및 전환/삭제/교체, 결정 응답, History 병합 및 미확정 입력, 평가 결과 갱신 및 검사 실행의 구체적 상태 전이와 동시성 계약을 결정한다. Physical Architecture에서는 실제 TypeScript 타입, 함수 시그니처, 모듈 공개 경로, Store와 Schema를 결정한다. Architecture Enforcement에서 승인된 Public API 외부 접근 및 effect 우회의 정적 검사/CI를 결정한다. 구현 및 테스트 수행은 이번 설계 범위가 아니다.
