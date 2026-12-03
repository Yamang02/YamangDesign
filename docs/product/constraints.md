# Product Constraints

- 상태: Domain별 제약 분석 및 순차 합의 진행 중 (2026-12-02).
- 의미와 소유권: [Product Domain](./domain.md).
- 행동과 응답: [Product Behavior](./behavior.md).

## 1. Foundation (합의, 2026-12-02)

- Foundation의 생성 기능은 자원 데이터를 산출하며 Library 원본, 사용자 문서, Preview 적용 상태를 직접 변경하지 않는다.
- Library에서의 탐색 및 표현 조건 조작은 원본 자산을 수정하지 않는다.
- 생성된 자원을 사용자 Theme에 반영하는 변경은 Authoring의 책임이다.
- 현재 범위에 별도의 사용자 Foundation Document, Palette 관리 시스템을 추가하지 않는다.
- 기본 Palette의 명칭과 개수, 기본 Scale의 단계 명칭과 개수를 모든 사용자 구성에 강제하지 않는다.
- Palette, System Color Palette, Semantic Mapping의 독립성을 유지한다. 브랜드 Palette에서 System Color를 파생하도록 강제하지 않는다.
- 구체적인 생성 색공간, 알고리즘, gamut 처리, 값 및 세부 Token Inventory는 기존 합의대로 후속 설계 및 비교 검증 대상이다. 필수 접근성 및 기술적 제약을 유지한다.

세부 근거: [Token Inventory & Foundation Taxonomy](../plans/2026-11-30-token-inventory-design.md), [Shared Language](../plans/2026-11-29-shared-language-design.md).

### 1.1. Library → Workbench (합의, 2026-12-03)

- 탐색 자산 및 설정의 전달은 사용자의 명시적 행동으로 수행한다.
- Foundation/Theme/Style Preset은 Theme Studio, UI Pattern/Composition은 Playground로 연결한다.
- 새 문서 생성 또는 기존 문서 반영을 명시적으로 선택하게 한다. 기존 문서와 Library 원본을 암묵적으로 덮어쓰지 않는다.
- 기존 문서 반영은 Authoring의 검증 및 History 계약을 따른다.

## 2. Theme — Preset 적용 (합의, 2026-12-02)

- Theme Preset 적용은 전체 Theme 구성을 교체한다. 명시적 Override는 전체 교체 대상에서 제외한다.
- 부분 Preset 적용은 정의된 구성으로 범위를 제한한다. 대상 외 구성은 변경하지 않는다.
- Preset 변경으로 기존 명시적 Override를 자동 제거하지 않는다. 제거는 사용자의 명시적 Reset에 따른다.
- Preset 적용이 Theme Resolution의 기존 우선순위를 바꾸지 않는다.
- 유지된 Override의 기술적 유효성을 면제하지 않는다. 기존 Resolver의 참조 오류 및 진단 정책을 유지한다. 참조 충돌 시 편집 및 해석 정책은 §2.1을 따른다.
- 원본 Library 자산은 수정하지 않는다. 사용자 문서 변경은 Authoring의 책임이다.

### 2.1. 참조 충돌 및 불완전 Draft (합의, 2026-12-02)

- 편집 가능한 Draft의 일시적 참조 무효성과 Resolved Theme의 기술적 유효성을 구분한다.
- 참조 무효성만을 이유로 Palette/Preset 편집을 일괄 차단하지 않는다.
- 사용자의 Mapping/Override를 임의로 제거하거나 다른 참조로 치환하지 않는다.
- 필수 값 누락, 무효한 값/타입, 누락 및 순환 참조 등 기존 Resolver Error에 해당하는 상태는 유효한 Resolved Theme 또는 유효한 디자인 산출물로 제공하지 않는다.
- Preview의 오류는 명시적으로 노출한다. 이전 유효 결과의 표시 정책은 §6을 따른다.
- Warning 및 Recommendation을 Error와 동일하게 취급하지 않는다. 필수 접근성 검증은 별도로 유지한다.
- 불완전한 Draft의 저장 및 작업 문서 Export는 §5를 따른다. Import 허용 및 복구 범위는 §5.3을 따른다.

### 2.2. 복수 Preset의 구성 충돌 (합의, 2026-12-02)

- 권장 구성보다 해당 표현 축의 사용자 명시적 선택을 우선한다.
- 부분 Preset의 부수 권장 설정은 독립적으로 선택한 다른 구성을 임의로 덮어쓰지 않는다.
- Preset 유형별 고정 우선순위 또는 단순 적용 시각을 권장 구성과 명시적 선택의 충돌 기준으로 삼지 않는다.
- Theme Preset 전체 교체와 부분 Preset의 명시적 대상 교체 정책 및 Override의 최종 우선순위는 유지한다.
- 동일 수준의 권장 구성 간 충돌은 마지막 적용을 우선한다. 이 기준을 명시적 선택, Mode 또는 Override보다 권장값을 우선하는 근거로 사용하지 않는다.

### 2.3. Mode (합의, 2026-12-02)

- Light Mode를 기본 Mode로 사용한다. 명시적으로 선택한 유효 Mode가 있으면 그 조건을 사용한다.
- 명시적인 잘못된 Mode 참조를 Light로 조용히 대체하지 않는다. 기존 Resolver 오류 정책을 유지한다.
- Mode 변경은 Theme의 정체성과 의미적 역할을 유지한다. Mode를 색상 Mapping에만 한정하지 않는다.
- 현재 Preview Mode 선택은 Theme Document 및 그 History를 변경하지 않는다.
- Mode 정의의 편집은 Authoring의 문서 변경 정책을 따른다.
- Mode의 구체적 표현 값 및 지원 범위는 선제 확정하지 않는다.
- Shell의 고정 Light 정책과 Preview Scope의 독립성을 유지한다.

### 2.4. Preset 적용 단위 (합의, 2026-12-03)

- Palette, Typography, Density는 해당 구성, Style은 명시된 표현 영역, Theme은 전체 구성을 교체한다.
- 대상 범위와 부수 권장 설정을 구분하고 기존 Override를 보존한다.
- 적용 범위를 표시하며 매번 확인 모달을 강제하지 않는다.

## 3. Pattern — Variant (합의, 2026-12-02)

- 모든 Recipe에 동일한 Variant Axis 및 값을 강제하지 않는다.
- Recipe가 정의한 축의 자유 조합과 Preset의 부분 변경을 허용한다.
- Variant Preset을 허용 조합의 whitelist로 취급하지 않는다. 별도의 Recommended / Supported / Unsupported 분류 체계를 도입하지 않는다.
- 필수 제약은 기술적 유효성 및 접근성에 필요한 범위에서 정의한다. 미적 선호만으로 조합을 제한하지 않는다.
- 자유 조합이 모든 조합의 사전 검증 및 접근성 보장을 의미하지 않는다.
- 모든 Variant 조합의 사전 생성이나 별도 Specimen 구현을 요구하지 않는다.
- Variant와 실제 UI 상태에 대응하는 Visual State를 구분한다.

### 3.1. Anatomy 및 Visual State (합의, 2026-12-02)

- Recipe별 필요한 Anatomy와 Visual State를 정의하며 특정 DOM 구조, Component 계층, Headless UI 상태 모델을 강제하지 않는다.
- 양립 가능한 상태의 동시 적용을 허용한다. 충돌하지 않는 표현 속성은 우선순위를 이유로 제거하지 않는다.
- 공통 State Policy, 동일 표현 속성 충돌에 대한 Default Priority 및 Recipe별 재정의를 구분한다.
- Recipe별 우선순위 재정의가 필수 접근성 및 기술 제약이나 필요한 상태 식별 표현을 무효화해서는 안 된다.
- 모든 상태에 고정 점수를 부여하거나 전역적인 상태 전체의 승패를 결정하는 규칙을 강제하지 않는다.
- Library는 표현 계약을 제공한다. 실제 상태의 소유권 및 상호작용 구현은 소비 제품에 귀속한다.
- 구체적인 기본 순위 및 수치형 점수 체계는 아직 확정하지 않는다.

## 4. Composition — 구조적 무결성 (합의, 2026-12-02)

- 정상적인 편집 상태의 Composition은 Root ContainerBlock을 유지한다. Root 삭제를 허용하지 않는다.
- Block 계층에 순환 관계를 허용하지 않는다.
- UiPatternBlock의 하위 배치는 해당 자산이 정의한 Slot 허용 관계를 준수한다.
- Layout 변경은 기존 Block 및 하위 구조를 교체하거나 삭제하지 않는다.
- 구조적 무결성을 위반하는 Mutation은 차단하며 기존 구조를 유지한다.
- 비권장 배치, 간격 또는 미적 불균형만을 이유로 편집을 차단하지 않는다.
- 표현상의 불완전성은 구조적 무결성과 구분한다. Evaluation의 기술적 및 접근성 검증을 유지한다.

### 4.1. Block 편집 명령 (합의, 2026-12-03)

- 명령별 동작은 Product Behavior §4.1을 따른다.
- Duplicate는 Block 복제이며 Wrap은 동일 부모의 연속된 Block을 대상으로 한다.
- Cut/Copy/Paste 및 문서 간 Block 복사는 초기 범위에서 보류한다. 전문 Visual Builder 수준의 편집 기능을 선제 도입하지 않는다.
- 복수 Block 변경은 원자적이며 구조적 무결성을 준수한다.
- 일반 삭제는 Undo를 지원하며 텍스트 입력 중 Block 삭제 단축키를 실행하지 않는다.

## 5. Authoring — 문서 및 산출물 유효성 (합의, 2026-12-02)

- 작업 문서의 구조적 유효성과 표현 해석의 유효성을 구분한다.
- 구조적으로 유효한 미완성 문서의 표현 참조 오류만으로 로컬 저장 및 작업 문서 Export를 차단하지 않는다.
- 작업 문서 보존 시 사용자의 설정 및 참조 오류를 임의로 삭제하거나 수정하지 않는다.
- 구조적 무결성을 위반한 상태를 정상 문서로 편집·저장·Export하지 않는다. 손상된 외부 문서의 Import 및 복구 범위는 §5.3을 따른다.
- 기술적으로 유효하지 않은 해석 결과를 정상적인 디자인 산출물로 Export하지 않는다.
- 위 정책은 기존 Export 기능의 유효성 기준이며 새로운 출력 형식 또는 기능 범위를 확정하지 않는다.

### 5.1. Autosave, Save, Reset (합의, 2026-12-02)

- Autosave와 Save는 동일한 현재 작업 문서의 영속화를 수행한다. 별도의 수동 저장본 및 Draft 이중 영속화 모델을 도입하지 않는다.
- Save는 Autosave 대기 시간을 기다리지 않고 현재 문서의 저장을 실행한다.
- 로컬 저장 실패를 정상 저장으로 표시하거나 작업 변경을 조용히 폐기하지 않는다.
- Reset Section 및 Reset Theme은 지정 범위의 기본 구성 초기화이며 마지막 저장 snapshot 복구가 아니다.
- Reset은 문서 변경으로 처리한다. 취소 및 복원은 Undo/Redo 정책을 따른다.
- Preset 적용에 따른 Override 보존 정책은 유지한다. Reset Value는 해당 명시적 변경을 제거하며 Reset Section/Theme은 현재 Base Preset 기준으로 해당 범위를 초기화하고 범위 내 Override를 제거한다. 문서 ID 및 이름은 유지한다. Reset Theme에만 확인 절차를 제공한다.
- 저장, Preview Apply, Document Export 및 Design Export의 실행 의미를 결합하지 않는다. Export를 위해 로컬 저장을 강제하지 않는다.

### 5.2. History (합의, 2026-12-03)

- History의 기록 대상은 현재 열린 문서의 의미 있는 편집 변경이다.
- 연속 입력은 편집 행동의 경계에 따라 병합하며 복수 Block 이동 및 그룹화는 하나의 원자적 Transaction으로 취급한다.
- 선택, Preview 조건, Panel layout, Focus, Overlay, Viewport 등 일시적 UI 상태와 저장 실행은 문서 History에 포함하지 않는다.
- 현재 열린 문서의 in-memory History를 최대 100개 Transaction으로 제한하며 문서 전환/종료/새로고침 시 초기화한다.
- History의 영속화, Version History 및 multi-document Undo를 도입하지 않는다.
- Undo/Redo도 문서 구조적 무결성 및 Autosave 정책을 준수한다.

### 5.3. Document Import (합의, 2026-12-03)

- 구조적으로 유효한 문서는 표현 참조 오류만을 이유로 Import를 차단하지 않는다.
- 파싱 불가, 구조적 무결성 위반 및 지원하지 않는 Schema Version은 정상 문서 Import를 거부한다.
- 지원하는 구형 Schema는 승인된 Migration 후 현재 구조를 검증한다.
- 사용자 데이터를 임의로 수정, 제거 또는 대체하지 않는다. 승인된 Migration 및 명시적으로 선택된 신규 ID 부여의 범위는 구분한다.
- ID 충돌 시 기존 문서 교체는 사용자의 명시적 선택으로만 허용한다.
- 실패하거나 취소된 Import는 기존 문서 및 원본 파일을 변경하지 않는다.
- Import 자체로 Shell 또는 Preview Scope를 변경하지 않는다.
- 별도의 손상 문서 복구 기능은 초기 범위에서 제외한다.

### 5.4. 문서 전환 및 저장 실패 (합의, 2026-12-03)

- 저장 대기 및 진행 중인 문서는 현재 변경의 저장 성공 후 전환한다.
- 저장 실패 시 전환을 보류한다. Retry, Discard, Cancel을 제공한다.
- 저장되지 않은 변경의 폐기는 명시적 Discard 선택으로만 허용한다. 이미 저장된 문서를 삭제하지 않는다.
- 전환 취소 시 현재 문서 및 History를 유지한다.
- 문서 전환의 완료와 History 초기화 시점을 일치시킨다.
- 브라우저 종료 및 강제 새로고침에 동일한 비동기 저장 완료를 보장한다고 가정하지 않는다.

## 6. Evaluation — Resolution 실패 (합의, 2026-12-03)

- 현재 해석에 실패하면 해당 평가 맥락의 마지막 유효 Preview를 유지하고 이전 결과임을 명시한다. 이전 유효 결과가 없다면 오류 화면을 표시한다.
- 현재 Resolution 실패를 이전 유효 결과 또는 임의 fallback으로 은폐하지 않는다.
- 서로 독립적인 문서 및 Preview Scope 간 이전 유효 결과를 임의 공유하지 않는다.
- 현재 해석이 성공하면 현재 유효 결과를 표시한다.
- 이전 결과의 존재가 현재 무효한 Design Export를 허용하는 근거가 되어서는 안 된다.
- 이전 유효 결과는 일시적 평가 데이터이며 문서 정본 또는 영속 Snapshot 및 History로 관리하지 않는다.

### 6.1. Inspector (합의, 2026-12-03)

- Definition, Resolved Value 및 Computed Value의 의미와 대상 조건을 구분한다.
- 의도된 표현 차이와 표현 계약 위반을 구분한다. 단순 문자열 불일치만으로 오류를 판정하지 않는다.
- 실제 검사 대상의 Scope, Cascade 및 표현 조건을 고려한다.
- 검사 실패 및 비교 불가 상태를 정상 검증 결과로 표시하지 않는다.
- 이전 유효 Preview의 검사값을 현재 해석값으로 표시하지 않는다.
- 필요한 경우 사용자의 검사 목적과 함께 확인할 정보의 관계를 기준으로 Subtab을 구성한다. 기술적 분류나 내부 Domain/Layer 경계를 UI 정보 구조로 강제하지 않는다. 특정 탭 목록 및 전체 Surface의 동일 UI를 강제하지 않는다.
- Inspector는 읽기 전용이며 검사 및 탭 전환이 문서 및 History를 변경하지 않는다.
- 범용 DOM Inspector 또는 CSS 편집 기능을 도입하지 않는다.

### 6.2. A/B Comparison (합의, 2026-12-03)

- A/B는 동일한 Composition 구조 및 콘텐츠를 참조한다. 비교 측별 독립 Composition 편집은 초기 범위에서 제외한다.
- 각 비교 측의 Theme, Mode, Density, Logical Viewport 및 Local Override 조건을 독립적으로 유지한다.
- 한쪽의 표현 조건, Scope 및 해석 오류가 다른 쪽에 암묵적으로 전파되어서는 안 된다.
- Split/Switch 및 표시 영역의 변화로 Composition이나 비교 조건을 변경하지 않는다. 표시 크기와 logical viewport를 구분한다.
- 실제 검사값 및 이전 유효 Preview를 해당 비교 측에 귀속한다.
- A/B의 Theme, Mode, Density, Logical Viewport 및 Local Override를 Composition에 귀속되는 평가 설정으로 저장하고 다시 열 때 복원한다. 편집 History에서는 제외한다.
- Split/Switch는 UI Preference로 관리한다. 선택 Block, 실제 UI Interaction State 및 검사 결과는 저장하지 않는다. 물리 저장 및 파일 교환 계약은 후속 설계 대상이다.

### 6.3. 진단과 필수 검증 (합의, 2026-12-03)

- Error, Warning, Recommendation의 기존 의미를 유지한다.
- 진단 수준과 개별 작업의 차단 조건을 동일시하지 않는다. 작업별 기존 유효성 정책을 적용한다.
- 기술적으로 무효한 해석을 성공으로 제공하지 않는다.
- 접근성 위험 및 미적 선호만으로 Resolution을 차단하지 않는다.
- 확인된 필수 접근성 위반은 별도 검증에서 적합 판정을 차단한다. 해석 성공이 해당 검증의 통과를 의미하지 않는다.
- 검증 실패 및 미검증 상태를 정상 통과로 표시하지 않는다.
- Stable 승격 및 배포의 기존 필수 검증 조건을 유지한다.

## 7. Asset Governance (합의, 2026-12-03)

- Lifecycle, 사이트 공개, 정식 Package 편입 및 Integration 검증을 독립적으로 판단한다.
- Stable 승격은 필수 검증 통과 및 소비 계약 확정과 문서 구비를 요구하며 자동 승격하지 않는다. 정식 Package 편입과 별도의 사용자 승인을 요구한다.
- 자산의 책임에 해당하는 필수 검증을 적용한다. 기술 및 필수 접근성 검증 실패에 대한 기존 배포 차단 조건을 유지한다.
- 정식 경로는 stable 및 packageIncluded 자산으로 제한한다. Experimental subpath는 Candidate 및 Stable 자산을 대상으로 하며 Experimental lifecycle 자산을 Package에 포함하지 않는다.
- 소비 시점의 필수 참조는 해당 배포 채널에서 완결되어야 한다. 빌드 시 완전히 해석된 내부 참조의 정책 및 명시적 외부 지원 조건을 유지한다. 참조로 자산을 자동 공개하거나 편입하지 않는다.
- Integration 미검증 상태를 검증 성공 또는 모든 Mechanism의 지원 보장으로 표시하지 않는다.
- Package 단위의 공개 소비 계약 호환성을 기준으로 SemVer를 적용한다. Experimental 경로의 호환성 예외와 정식 경로의 Deprecation 정책을 유지한다.
- Governance를 위한 별도 관리 UI, 승인 시스템 및 자산별 독립 Version 관리 체계를 도입하지 않는다.
- 실제 Publish, private 설정 해제 및 공개 제한 변경은 별도 승인을 따른다.

세부 근거: [Asset Governance](../plans/2026-11-30-asset-governance-design.md) §§1–9, [Package Release Policy](../plans/2026-12-01-package-release-policy-design.md).

## 8. 후속 분석

상위 Behavior 및 Constraints 이관을 완료했다. 다섯 잔여 UX 계약을 확정했으며 Use Case Inventory 설계로 진행한다. 기존 승인 제약은 별도 변경 합의 전까지 유효하다.
