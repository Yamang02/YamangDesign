# Product Domain

- 상태: 분석 및 순차 합의 진행 중. 논리적 의미와 소유권을 정의하며 물리 모듈, Aggregate, 저장 Schema를 확정하지 않는다.
- 선행 정본: Purpose & Values, Shared Language, Token Inventory & Foundation Taxonomy, Library Distribution, Pattern Systemization, Workbench IA, Workbench Surface Contract, Asset Governance, Target Re-architecture. 기존 세부 정책은 해당 정본을 따른다.

## 1. 제품 책임 (합의)

Design Library는 체계화된 디자인 자산을 공급한다. Workbench는 정의된 자산을 탐색·조합·편집·검증한다. Research는 기존 디자인 체계 안팎의 표현을 자유롭게 연구한다. 이 구분을 Bounded Context 또는 물리적 Package의 일대일 분리로 해석하지 않는다.

IA 메뉴 및 Application Capability를 독립 Domain으로 자동 승격하지 않는다. Domain은 소유하는 의미, 관계, 규칙으로 구분한다. Research Lab의 구현 면제 정책은 Target Re-architecture §3.1을 따른다.

## 2. Foundation / Theme (합의, 2026-12-02)

Foundation과 Theme은 독립적인 논리적 Domain으로 구분한다.

| Domain | 소유 의미 |
| --- | --- |
| Foundation | 디자인을 구성하는 개별 표현 자원 및 해당 자원의 구성·생성 규칙. Color/Color Scale/Palette, Typography, Spacing, Size, Shape, Surface, Motion 등 기존 Foundation taxonomy에 따른다. |
| Theme | Foundation 및 관련 디자인 정의의 선택·참조·조합, Preset, Theme Definition, Mode, Override, Semantic Mapping의 적용과 Resolution. |

Color Scale 생성은 Foundation의 책임이다. 선택된 Palette 및 Mapping을 해석하여 Resolved Theme을 산출하는 것은 Theme의 책임이다. Palette가 기본 Semantic Mapping을 권장 설정으로 참조하는 기존 계약은 유지한다. Palette와 Semantic Mapping의 정의 및 책임은 독립적으로 유지한다.

Foundation이 특정 사용자 Theme, 편집 문서 또는 Preview 상태를 알 필요는 없다. Theme Definition과 Resolved Theme을 구분하고 해석 결과를 독립적인 편집 정본으로 중복 관리하지 않는다. 기존 Resolution 우선순위 Foundation Defaults → Preset → Theme → Mode → Override를 유지한다.

Style의 구체적 소유권, Token 계층별 정의 소유권, Pattern/Composition과의 참조 방향은 후속 분석에서 확정한다. Layout과 Layering은 기존 taxonomy에 따라 각각 Composition 및 Presentation 규격으로 다루며 Foundation에 일괄 포함하지 않는다.

## 3. Pattern / Composition (합의, 2026-12-02)

Pattern과 Composition은 독립적인 논리적 Domain으로 구분한다.

| Domain | 소유 의미 |
| --- | --- |
| Pattern | Functional Pattern, Perceptual Pattern 및 구체적인 표현 계약. Recipe는 Pattern의 하위 개념이며 Anatomy, Variant, Visual State를 필요한 범위에서 정의한다. |
| Composition | 표현 대상 간 배치 및 관계 규칙. Recipe에 종속되지 않는 독립 Layout 규칙도 포함한다. |

구분 기준은 자산의 크기나 복잡도가 아닌 설계 책임이다. 하나의 표현 대상은 Recipe와 Composition 양쪽의 정의를 가질 수 있다. Card의 시각적 표현은 Recipe의 책임이며 내부 요소의 배치와 관계는 Composition의 책임이다. 기존 [Pattern Systemization](../plans/2026-11-29-pattern-systemization-design.md) §4의 의미를 유지한다.

Domain 구분은 파일, Package, Aggregate의 일대일 분리를 요구하지 않는다. Library의 Composition Definition과 Workbench에서 사용자가 편집하는 Composition Document의 소유권은 §4를 따른다.

## 4. Authoring (합의, 2026-12-02)

Authoring을 Foundation, Theme, Pattern, Composition과 구분되는 독립 Domain으로 정의한다. Theme과 Composition은 순수한 디자인 의미와 규칙을 소유하고 Authoring은 사용자가 편집하는 작업물의 식별, 변경 및 편집 생명주기를 소유한다.

| 구분 | 디자인 정의 | 사용자 작업물 |
| --- | --- | --- |
| Theme | Theme Definition — Theme Domain | Theme Document — Authoring Domain |
| Composition | Composition Definition — Composition Domain | Composition Document — Authoring Domain |
| 생명주기 | Asset Lifecycle | Document Lifecycle |
| 변경 주체 | 개발자 | 사용자 |

Authoring은 문서 identity, 문서별 편집 상태, Draft 및 저장 의미를 소유한다. 실제 값과 구조의 유효성은 해당 디자인 Domain의 규칙을 따른다. Authoring이 Theme Resolution이나 Composition 규칙을 독자적으로 재정의하지 않는다. Library의 디자인 정의는 사용자 문서, 브라우저 저장소 및 편집 이력에 의존하지 않는다.

Theme Document와 Composition Document는 독립적인 작업물 및 저장 단위다. Composition은 Theme Document를 ID로 참조하며 Theme Definition을 중복 포함하지 않는다. 동일 Composition에 복수 Theme을 적용할 수 있다. 기존 Workbench Surface Contract §7–9의 편집, 저장, Import/Export 및 참조 오류 정책을 유지한다. Preview Apply, 저장, 파일 Export는 서로 독립적인 행동이다.

History와 Persistence는 Authoring이 활용하는 Application Capability로 분류한다. History는 의미 있는 문서 편집 Transaction의 Undo/Redo를 지원하며 Persistence는 작업물의 저장과 복원을 수행한다. 독립 Domain으로 승격하지 않는다. 문서 상태, 저장 완료 여부, 편집 이력 및 UI의 일시적 상태를 동일 개념으로 취급하지 않는다.

공통 Document 모델, Aggregate 경계, 편집 API, Draft/commit/save의 상태 전이 및 구체적 참조 계약은 후속 Behavior/Domain Model 분석에서 결정한다. 공통 Authoring을 도입한다는 이유로 모든 작업물에 같은 데이터 구조나 편집 규칙을 강제하지 않는다.

## 5. 후속 분석 후보 (미확정)
- Asset Governance: 자산 Lifecycle, 공개 여부, 배포 자격의 소유권.
- Catalog, Evaluation, Portability, Distribution: 독립 Domain인지 Application Capability인지 검토한다.
- Contexts 및 Research: 콘텐츠 제공 책임과 독립 모델 필요 여부를 검토한다.

후속 후보는 신규 기능 또는 구현 요구사항의 확정을 의미하지 않는다.
