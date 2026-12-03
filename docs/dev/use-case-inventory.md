# Use Case Inventory

- 상태: 분류 및 기록 기준 합의 (2026-12-03); 8개 책임 영역의 34개 작업 목록 및 상위 Product 계약 대응 검토 완료. 구현 승인 아님.
- 근거: [Development Architecture](architecture.md) §§1–3, [Product Domain](../product/domain.md), [Product Behavior](../product/behavior.md), [Product Constraints](../product/constraints.md).

## 1. 분류 및 수록 기준 (합의)

| 분류 | 책임 | 예시 |
| --- | --- | --- |
| Mutation | 의미 있는 작업 상태 변경 | ApplyPreset, MoveBlocks |
| Query | 상태 및 정보 조회 | ListAssets, GetThemeDocument |
| Runtime Operation | 저장 및 외부 실행 | SaveDocument, ExportDocument |
| Pure Function | 상태 변경 없는 계산 | ResolveTheme, GeneratePalette |
| Presentation Action | 일시적인 UI 조작 | SelectTab, TogglePanel |

Application 경계에서 호출할 의미 있는 작업을 중심으로 Inventory를 구성한다. Mutation, Query 및 공개 실행 계약이 필요한 Runtime Operation을 수록 대상으로 삼는다. 순수 계산과 Presentation Action에는 별도의 Use Case ID를 부여하지 않는다. Runtime 내부 단계 자체를 각각 공개 작업으로 승격하지 않는다. 위 분류는 작업의 책임을 설명하기 위한 것으로 공통 실행 Framework 또는 타입 계층을 요구하지 않는다.

예시 명칭은 설명용이며 개별 작업 및 공개 API를 확정한 것이 아니다. 작업 목록과 책임 경계를 먼저 확정하고 구체적인 API 시그니처, Schema, 상태 관리 구현은 후속 설계에서 결정한다.

## 2. Application 작업 책임 분류 (합의, 2026-12-03)

| 책임 영역 | 주요 작업 |
| --- | --- |
| Catalog | 자산 검색 및 조회 |
| Document Lifecycle | 문서 생성, 열기, 전환 |
| Theme Authoring | Preset 적용, 구성 변경, Reset |
| Composition Authoring | Block 추가, 편집, 이동, 삭제 |
| Evaluation | Preview 적용, 비교 조건 변경, 실제 표현 검사 |
| History | Undo / Redo |
| Persistence | 저장, 복원 |
| Portability | Import / Export |

Inventory는 Domain 분류보다 Application 작업 책임을 기준으로 구성한다. 위 책임 영역은 목록의 논리적 분류이며 독립 Domain, 물리 모듈 또는 API namespace의 일대일 분리를 강제하지 않는다.

Foundation, Theme, Pattern, Composition의 순수 계산 및 검증은 각 Domain의 책임으로 유지한다. Governance 및 Distribution의 개발·빌드·릴리스 작업은 Workbench Runtime Use Case 목록과 구분한다. 개별 작업의 수록 여부 및 중복되는 실행 책임은 후속 목록 검토에서 결정한다.

## 3. Catalog (합의, 2026-12-03)

| 작업 | 분류 | 책임 |
| --- | --- | --- |
| ListAssets | Query | 자산 목록 조회, 검색 및 필터링 |
| GetAsset | Query | 개별 자산 정의 및 상세 정보 조회 |

검색, 필터링, 정렬 및 자산 유형은 ListAssets의 조회 조건으로 처리한다. 자산 유형별 동일 목적 Query를 중복 정의하지 않는다. Catalog는 자산 정본 및 기존 공개 정책을 따르며 자산 변경 또는 독립 정본을 소유하지 않는다.

## 4. Document Lifecycle (합의, 2026-12-03)

| 작업 | 분류 | 책임 |
| --- | --- | --- |
| ListDocuments | Query | 작업 문서 목록 조회 |
| GetDocument | Query | 개별 문서 조회 |
| CreateDocument | Mutation | 작업 문서 생성 |
| RenameDocument | Mutation | 문서 이름 변경 |
| DuplicateDocument | Mutation | 독립 작업 문서 복제 |
| DeleteDocument | Mutation | 작업 문서 삭제 |
| OpenDocument | Mutation | 활성 작업 문서 전환 |
| CloseDocument | Mutation | 현재 작업 문서 닫기 |

ThemeDocument와 CompositionDocument의 공통 생명주기 작업을 통합하되 각 문서의 고유 구성과 유효성 규칙을 유지한다. 공통 Schema 또는 Aggregate를 강제하지 않는다. OpenDocument는 Product Behavior §5.4의 저장 완료 및 실패 처리 정책을 포함하며 별도의 SwitchDocument를 중복 정의하지 않는다.

DeleteDocument의 참조 관계 처리, 활성 문서 삭제, CloseDocument 시 저장 정합성 및 복제 세부 계약은 후속 설계 대상이다. 목록 합의는 삭제에 따른 Cascade, 자동 참조 교체 또는 별도의 복구 기능을 승인하지 않는다.

## 5. Theme Authoring (합의, 2026-12-03)

| 작업 | 분류 | 책임 |
| --- | --- | --- |
| ApplyThemePreset | Mutation | 전체 및 부분 Preset 적용 |
| ChangeThemeConfiguration | Mutation | Foundation 선택 및 직접 구성 변경 |
| ChangeSemanticMapping | Mutation | Semantic Token 참조 변경 |
| ChangeModeConfiguration | Mutation | Mode별 표현 구성 변경 |
| SetThemeOverride | Mutation | 명시적 Override 설정 |
| ResetThemeConfiguration | Mutation | Value / Section / Theme 범위 초기화 |

Palette, Typography, Density 등 설정 유형별로 동일 목적의 변경 작업을 중복 정의하지 않는다. 전체 및 부분 Preset 적용을 ApplyThemePreset으로 통합한다. Reset은 대상 범위로 구분한다. ChangeThemeConfiguration은 허용된 설정 변경을 명시적으로 표현하며 범용 Document Patch API를 제공하지 않는다. Semantic Mapping, Mode 및 Override 변경은 각 작업의 의미와 검증 경계를 유지한다.

Product Behavior §§2–2.4, 5.1–5.2 및 대응 Constraints의 Preset 적용 범위, 권장 설정 우선순위, Override 보존, 불완전 Draft 허용, Reset 및 History/Autosave 정책을 따른다. Foundation 생성 및 Theme Resolution은 순수 함수로 유지한다. Preview의 Mode 선택 및 Theme 적용은 Evaluation의 책임으로 구분한다. 구체적인 입력 형태, 적용 범위 표현 및 변경 실행 계약은 후속 설계에서 결정한다.

## 6. Composition Authoring (합의, 2026-12-03)

| 작업 | 분류 | 책임 |
| --- | --- | --- |
| AddBlocks | Mutation | 지정된 위치에 Block 추가 |
| ChangeBlockConfiguration | Mutation | Block 속성 및 Layout 구성 변경 |
| ChangeBlockVariant | Mutation | Variant Preset 적용 및 개별 Axis 변경 |
| MoveBlocks | Mutation | 순서 및 소속 변경 |
| DuplicateBlocks | Mutation | 선택 Block 복제 |
| DeleteBlocks | Mutation | 선택 Block 및 하위 구조 삭제 |
| WrapBlocks | Mutation | 동일 부모의 연속된 Block을 Container로 감싸기 |
| UnwrapBlocks | Mutation | Container 해제 및 하위 Block 이동 |

Playground의 초기 목적은 디자인 자산의 조합 및 표현 검증이다. 전문 Visual Builder 수준의 편집 기능을 선제 도입하지 않는다. Cut/Copy/Paste 및 문서 간 Block 복사는 초기 범위에서 보류한다. 별도의 Action 판단 Query 및 Clipboard 작업을 도입하지 않고 기존 Domain의 구조 검증 규칙을 재사용한다.

Container/UI Pattern/Content별 동일 목적 작업을 중복 정의하지 않는다. Layout 변경은 ChangeBlockConfiguration, DnD 및 키보드 이동은 MoveBlocks에 포함한다. 단일 및 복수 Block 변경은 동일 작업 계약을 사용한다. 실제 Container 생성 및 해제를 표현하기 위해 기존 Group/Ungroup 명칭을 Wrap/Unwrap으로 변경한다. Product Behavior §§3–4.1 및 대응 Constraints의 유효성 정책과 원자성, History 계약을 유지한다.

참고 대상은 [Puck](https://puckeditor.com/), [Craft.js](https://craft.js.org/), [Webflow Wrap/Unwrap](https://help.webflow.com/hc/en-us/articles/33961317239315-Wrap-element-in-div-or-link-block) 등의 편집 모델과 UX이다. 해당 도구의 의존성 도입 또는 기능 전체의 계승을 의미하지 않는다.

## 7. Evaluation (합의, 2026-12-03)

| 작업 | 분류 | 책임 |
| --- | --- | --- |
| ApplyPreviewTheme | Mutation | 지정된 Preview Scope에 Theme 적용 |
| ChangePreviewCondition | Mutation | Mode, Density, Logical Viewport 및 Local Override 변경 |
| GetEvaluationResult | Query | 현재 해석 결과 및 진단 조회 |
| InspectTarget | Runtime Operation | 지정된 대상의 실제 표현값 검사 |

A/B Comparison은 동일 작업 계약에서 대상 Scope를 구분하여 처리한다. ApplyPreviewTheme은 명시적으로 선택한 Scope에만 적용하고 Shell 또는 다른 Library Scope에 전파하지 않는다. Preview 조건 변경은 Theme/Composition의 편집 History와 분리하며 Composition에 귀속되는 비교 설정의 저장 및 복원 정책은 Product Behavior §6.2를 따른다.

GetEvaluationResult는 현재 Resolution의 성공/실패 및 진단을 조회하고 이전 유효 Preview와 구분한다. InspectTarget은 지정된 Specimen 또는 Block과 해당 Scope의 실제 브라우저 적용값을 읽기 전용으로 검사한다. Definition, Resolved Value 및 Computed Value의 비교와 검증 실패/미검증의 구분은 Product Behavior §§6–6.3 및 대응 Constraints를 따른다. 검사 결과를 문서 정본이나 영속 평가 이력으로 관리하지 않는다.

Split/Switch, Inspector Subtab 및 Edit/Preview 전환은 Presentation Action으로 관리하며 기존 선택 복원 및 실제 UI interaction 정책을 유지한다. Theme Resolution은 순수 함수로 제공한다. 별도의 Comparison 관리 시스템이나 범용 검사 엔진을 도입하지 않는다. Scope 식별, 검사 실행 시점, 결과 갱신 및 비동기 정합성은 후속 기술 설계에서 결정한다.

## 8. History (합의, 2026-12-03)

| 작업 | 분류 | 책임 |
| --- | --- | --- |
| UndoEdit | Mutation | 현재 열린 문서의 편집 변경 취소 |
| RedoEdit | Mutation | 현재 열린 문서의 취소된 편집 변경 복원 |

Product Behavior §5.2 및 대응 Constraints를 따른다. History 기록, 병합 및 초기화는 내부 실행 책임이며 별도의 공개 Use Case로 정의하지 않는다. Undo/Redo로 반영된 변경도 구조적 무결성 및 Autosave 정책을 준수한다.

## 9. Persistence (합의, 2026-12-03)

| 작업 | 분류 | 책임 |
| --- | --- | --- |
| SaveDocument | Runtime Operation | 현재 작업 문서의 로컬 저장 |

Autosave와 명시적 Save는 동일한 저장 실행 계약을 사용한다. 명시적 Save는 500ms debounce 대기 없이 실행을 요청한다. 별도 Autosave Use Case를 두지 않는다. 문서 복원은 OpenDocument의 책임에 포함하며 별도의 RestoreDocument를 정의하지 않는다. 저장 대기, 실패, 전환 및 복구 정책은 Product Behavior §§5.1, 5.4와 대응 Constraints를 따른다.

## 10. Portability (합의, 2026-12-03)

| 작업 | 분류 | 책임 |
| --- | --- | --- |
| ImportDocument | Mutation | 외부 작업 문서 검증 및 명시적 생성 또는 교체 |
| ExportDocument | Runtime Operation | 현재 작업 문서의 파일 산출 |
| ExportDesign | Runtime Operation | 유효하게 해석된 디자인 산출물의 Export |

Import의 파싱, Schema Version 검사, Migration, 구조 및 표현 참조 검증, ID 충돌 검사는 내부 실행 단계로 처리한다. 기존 문서 교체 및 신규 ID 부여는 사용자의 명시적 선택에 따른다. Document Export와 Design Export는 서로 및 로컬 저장과 독립적인 실행 계약으로 유지한다. 각 작업은 Product Behavior §§5–5.4, 6 및 대응 Constraints의 유효성 정책을 따른다. Design Export의 구체적인 지원 형식 및 Composition 외부 산출물 제공 범위는 별도 설계 대상이다.

## 11. Product 계약 대응 및 중복 검토 (합의, 2026-12-03)

| Product 행동 또는 책임 | 기존 실행 계약 |
| --- | --- |
| Library → Workbench 신규 작업 문서 | CreateDocument 및 필요한 기존 Authoring 계약 |
| Library → Workbench 기존 작업 문서 반영 | ApplyThemePreset, ChangeThemeConfiguration, AddBlocks 등 대상에 해당하는 기존 Authoring 계약 |
| 저장 실패 후 Retry / Discard / Cancel | SaveDocument 및 문서 전환 실행 계약 |
| Undo/Redo 가능 여부 | History의 읽기 상태 |
| 저장 대기/진행/성공/실패 상태 | Persistence의 읽기 상태 |
| Foundation 생성 및 Theme Resolution | Domain 순수 함수 |
| Block 배치 및 편집 가능 여부 | 기존 Domain 검증 규칙 |
| Governance 및 Distribution | 별도 개발, Build/Release 책임 |

Library 전달은 Product Behavior §1.1에 따른 명시적 생성 또는 기존 문서 반영을 수행한다. 기존 작업의 의미와 검증·History·저장 계약을 재사용한다. 별도 Transfer Use Case 또는 범용 조합 실행 Framework를 도입하지 않는다. 복합 전달의 원자성, 초기 문서 구성, 전달 Payload 및 Navigation 계약은 후속 설계에서 결정한다. 기존 문서 및 Library 원본을 암묵적으로 덮어쓰지 않는다.

Retry, Discard 및 Cancel은 Product Behavior §5.4와 Architecture §21의 전환 실행 계약에서 처리한다. 독립적인 범용 Discard Mutation이나 저장된 문서 삭제로 확대하지 않는다. History 및 Persistence의 상태는 각 책임의 읽기 계약으로 제공하며 별도의 Query ID를 추가하지 않는다. 실제 읽기 API 및 상태 갱신 계약은 State Ownership / Application Public API 설계에서 결정한다.

Product Domain, Behavior, Constraints 및 Workbench Surface Contract의 상위 작업 범위에 대한 대응 검토를 완료했다. 현재 목록에 새로운 작업을 추가하거나 중복 제거할 필요가 확인되지 않았다. 이는 개별 입력·출력 및 모든 세부 Surface 조작의 구현 검증 완료를 의미하지 않는다. DeleteDocument 참조 처리, 복제 및 문서 종료, Import 교체, 전달의 원자성, 비교 설정 저장 및 Design Export 범위 등의 미확정 계약은 유지한다.

## 12. 후속 설계

현재 합의된 작업은 34개(Mutation 25개, Query 5개, Runtime Operation 4개)이다. 상위 Product 계약 대응 및 중복 검토를 완료했으며 Mutation Shapes / State Ownership 설계로 진행한다. 작업의 변경 범위, 상태 소유권 및 실제 공개 API는 후속 Mutation Shapes / State Ownership / Application Public API 설계에서 구체화한다.
