# YamangDesign — Asset Governance

- Status: 상위 정책 합의 완료. 구현 승인 아님.
- Date: 2026-11-30.

## 1. Asset Lifecycle 및 배포 자격 (합의)

Lifecycle은 디자인 자산의 성숙도를 나타낸다.

| 상태 | 의미 |
| --- | --- |
| Experimental | 목적과 식별 정보가 있는 실험 자산 |
| Candidate | 재사용 가능한 표현 계약이 정의된 검증 대상 |
| Stable | 필수 검증을 통과하고 소비 계약이 확정된 자산 |

Stable은 검증된 소비 계약을 의미한다. 실제 Package 포함 여부와 독립적이다. 승격은 자동으로 처리하지 않으며 별도 승인 조직이나 심사 절차를 요구하지 않는다.

콘텐츠 공개 여부, Package 배포 여부 및 Integration 검증 여부는 각각 독립적으로 판단한다. 공개 Research 실험 자산은 Package 배포 없이 존재할 수 있으며 Stable 자산이 반드시 Package에 포함될 필요는 없다. 실험 자산을 Package Export에 자동 포함하지 않는다. 공개 소비 계약의 참조 완결성은 §5.1을 따른다.

기존 [Pattern Systemization](./2026-11-29-pattern-systemization-design.md) §7의 대표 Specimen 검증 기준 및 [Library Distribution](./2026-11-29-library-distribution-design.md) §3.3의 기술적 유효성/접근성/권장 사항 구분을 유지한다.

## 2. Lifecycle 진입 조건 및 책임 기반 검증 (합의, 2026-11-30)

| 상태 | 진입 조건 |
| --- | --- |
| Experimental | 식별 정보, 연구 목적 |
| Candidate | 재사용 목적, 사용 맥락, 소비 계약 정의 |
| Stable | 소비 계약 확정, 필수 검증 통과, 사용 문서 구비 |

Stable 승격에는 자산이 소유하는 소비 계약에 해당하는 필수 검증만 적용한다. 모든 자산에 동일한 검증 항목을 강제하지 않는다. 기존 대표 Specimen 및 Resolver 검증 정책을 재사용한다.

| 자산 (예시) | 주요 검증 대상 |
| --- | --- |
| Palette | 색상 정의 및 참조 유효성 |
| Theme | Resolution, Semantic Mapping, 접근성 |
| Recipe | 표현 계약, 대표 Specimen, 접근성 |
| Composition | 배치 및 관계, 조합 가능성 |
| Preset | 구성 유효성, 해석 결과, 적용 맥락 |

위 표는 책임 기반 검증의 예시이며 전수 체크리스트 또는 상세 테스트 명세가 아니다.

## 3. Integration 검증 기록 (합의, 2026-11-30)

Integration은 자산의 Lifecycle과 독립적으로 관리한다. 별도의 Integration Lifecycle 또는 상태 전이 체계를 두지 않는다.

검증 기록에는 Mechanism, 검증 대상 Version, 검증 범위, 결과 및 확인된 제약을 포함한다. 검증 기록을 근거로 지원 범위와 제약을 표시하며 검증 기록이 없는 대상은 미검증으로 표시한다. 검증되지 않은 Mechanism의 사용을 제한하지 않으며 모든 Mechanism의 호환성을 보증하지 않는다.

대표 Specimen 및 Primary Mechanism 정책을 유지한다. 개별 기록의 Schema와 검증 자동화는 Vertical Slice에서 필요한 범위부터 구체화한다.

## 4. 자산 정보의 SSOT 및 재사용 (합의, 2026-11-30)

자산의 식별, 명칭, 분류, 목적, 사용 맥락, Lifecycle, 공개 및 배포 관련 정보는 각각 단일 정본에서 관리하며 Library Catalog, Workbench Explorer, Manifest 등 필요한 소비 영역에서 재사용한다. 기존 Pattern Specification의 Identity / Purpose / Context 및 명세 책임 구분을 유지한다. 동일 정보를 여러 소비 영역에서 수동으로 중복 관리하지 않는다.

중앙 Registry 또는 개별 자산 정의를 통한 분산 관리 중 어느 방식도 현 단계에서 강제하지 않는다. 구체적인 등록 방식, 필수 Metadata 필드, 식별자 규칙, Schema 및 Manifest 생성 방식은 Vertical Slice에서 결정한다.

## 5. 공개 및 Package 편입 조건 (합의, 2026-11-30; 2026-12-01 사용자 결정)

2026-12-01 사용자 결정: lifecycle과 배포 채널을 분리한다. Experimental subpath는 같은 Package 안의 소비 경로이며 별도 Package나 Preview Release가 아니다.

| Lifecycle | 사이트 공개 | 정식 Package 경로 | Experimental subpath |
| --- | --- | --- | --- |
| Experimental | 가능 | 불가 | 불가 |
| Candidate | 가능 | 불가 | 가능 |
| Stable | 가능 | 선택적 허용 | 가능 |

정식 경로에는 `stable && packageIncluded` 자산만 포함한다. Experimental subpath에는 Candidate 및 Stable 자산을 포함하며 `packageIncluded`는 정식 경로 편입 여부를 결정한다. Experimental lifecycle 자산은 Package에서 제외한다. Stable 승격이 자동으로 정식 경로에 편입됨을 의미하지 않는다. Experimental subpath는 SemVer 호환을 보장하지 않으며 Patch 또는 Minor Release에서 자산을 변경하거나 제거할 수 있다. 실 publish 및 `private: true` 해제는 별도 승인을 필요로 한다. 기존 사이트 공개 제한 정책은 그대로 유지한다.

### 5.1. 배포 참조 완결성 (리뷰 F-01 반영, 합의, 2026-11-30)

공개 소비 계약에 필요한 직접 및 간접 참조는 해당 배포 채널의 결과 안에서 충족되어야 한다. 참조 관계만으로 자산을 자동 공개하거나 Package에 편입하지 않는다.

2026-12-01 사용자 결정: 정식 경로 자산은 소비 시점에 Experimental 경로 자산을 참조할 수 없다. Experimental 자산은 Experimental 경로에서 함께 소비 가능한 Candidate 또는 Stable 자산을 참조할 수 있다. 빌드 시점 참조는 채널과 무관하게 완전히 해석된 산출물을 검증하며 아래 기존 원칙을 따른다.

| 참조 유형 | 처리 원칙 |
| --- | --- |
| 정식 경로에서 소비 시 필요한 공개 자산 참조 | 참조 대상도 정식 경로에 포함되어야 함. Experimental 경로만 제공되는 대상 참조는 차단 |
| Experimental 경로에서 소비 시 필요한 공개 자산 참조 | 참조 대상이 동일 Package의 Experimental 결과에서 소비 가능해야 함; Stable 대상 참조 허용 |
| 빌드 시 내부 참조 | 참조를 완전히 해석한 산출물의 공개 소비 계약을 검증; 내부 입력 자산의 독립 Stable 승격 또는 공개는 강제하지 않음 |
| 외부 자원 참조 | 필요한 외부 자원 및 지원 조건을 명시 |
| 충족되지 않은 필수 참조 | 해당 소비 계약의 배포 차단 |

예를 들어 정식 Theme이 소비 시 Candidate Palette를 필요로 한다면 정식 경로에서 배포할 수 없다. 같은 참조는 Experimental Theme에서 Experimental 결과에 함께 포함된 Candidate Palette를 소비할 때 허용된다. Palette가 빌드 시 완전히 해석되고 결과의 공개 계약이 검증되었다면 정식 Resolved CSS는 배포할 수 있다. 동일 원칙을 TS 및 JSON의 해석된 산출물에도 적용한다. 소비 형태별 지원 범위를 명시하며 제공하는 동일 해석 결과의 일관성을 유지한다. 기존 비공개 자산의 공개 제한 정책은 그대로 적용한다.

## 6. 변경 및 호환성 정책 (합의, 2026-11-30)

단일 배포 Package를 Version 관리 단위로 삼는다. 개별 자산에 독립 Version을 부여하지 않으며 변경 이력은 Changeset 및 Changelog를 통해 추적한다. SemVer는 공개 소비 계약의 호환성을 기준으로 적용한다.

| 변경 유형 | 기준 및 예시 |
| --- | --- |
| Patch | 기존 계약에 부합하는 오류 수정 |
| Minor | 하위 호환성을 유지하는 Recipe, Token, Variant, Preset 등의 추가 |
| Major | 공개 Token 제거, 기존 Anatomy 계약 변경 등 하위 호환성을 파괴하는 변경 |

변경 대상의 종류만으로 Version 증가 수준을 결정하지 않고 실제 공개 소비 계약에 미치는 영향을 기준으로 판단한다.

## 7. Deprecation 및 제거 정책 (합의, 2026-11-30)

공개 소비 계약의 제거에 앞서 Deprecated 표시와 대체 자산 또는 Migration 방법을 안내한다. Deprecated 상태에서도 기존 소비 계약의 호환성을 유지한다. 하위 호환성을 파괴하는 실제 제거는 Major Release에서 진행한다. 고정된 유예 기간이나 Release 횟수는 강제하지 않는다.

## 8. 문서와 구현 계약의 일관성 (합의, 2026-11-30)

기존 Hybrid SSOT 및 Pattern Specification의 책임 구분을 유지한다.

| 정보 | 관리 주체 |
| --- | --- |
| 사용 목적, 맥락, 설계 근거 | Authored Documentation |
| Token, Variant, Anatomy 정의 | TypeScript Definition |
| CSS 표현 규칙 | Authored CSS |
| 자산 목록, 지원 속성, 현재 상태 | SSOT 기반 파생 정보 |
| 실제 사용 예시 | Representative Specimen |

자동으로 파생 가능한 정보를 문서에 수동으로 중복 작성하지 않는다. 배포 계약에 해당하는 정의와 문서는 동일한 Package Version을 기준으로 제공한다. 소비 계약 변경 시 관련 문서와 검증 사례를 함께 갱신한다. 문서 생성 방식 및 일관성 검증 자동화의 구체적인 구현은 Vertical Slice에서 결정한다.

## 9. 필수 검증 운영 정책 (합의, 2026-11-30)

| 검증 유형 | 검증 대상 | 처리 |
| --- | --- | --- |
| Technical | 참조, 타입, Resolution, Build, Export, 배포 참조 완결성 등 해당 소비 계약의 기술적 유효성 | 실패 시 배포 차단 |
| Accessibility | 대비, 가독성, 상태 식별 등 해당 자산의 필수 접근성 기준 | 실패 시 Stable 승격 및 배포 차단 |
| Compatibility | 기존 공개 소비 계약 유지 여부 | 호환성 영향에 따라 SemVer 적용 |
| Recommendation | 미적 조화 및 권장 조합 | 안내만 제공 |

기계적으로 판단할 수 있는 항목은 자동 검증하며 실제 표현 및 사용 맥락에 대한 판단은 Workbench 기반 수동 검증으로 수행한다. §2의 책임 기반 검증 및 기존 Resolver 진단 정책을 유지한다. 소비 제품이 소유하는 Interaction 및 제품 접근성 검증 책임을 대체하지 않는다.

## 10. 상위 설계 종료 및 후속 범위

Asset Governance 상위 정책 합의를 완료한다. 자산 등록의 구체적 기준, Schema, 테스트 도구, 세부 검증 항목, CI Pipeline 및 자동화는 Vertical Slice에서 필요한 범위부터 구체화한다. 다음 논의는 Migration Strategy이다. 구현 및 master 병합은 별도 승인 전 진행하지 않는다.
