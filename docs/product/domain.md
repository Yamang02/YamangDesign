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

## 3. 후속 분석 후보 (미확정)

- Pattern: Functional/Perceptual Pattern, Recipe, Anatomy, Variant, Visual State.
- Composition: 배치 및 관계 규칙과 사용자 편집 블록의 의미 경계.
- Theme/Composition Authoring: 정의 자산과 사용자 작업 문서의 소유권 및 편집 상태.
- Asset Governance: 자산 Lifecycle, 공개 여부, 배포 자격의 소유권.
- Catalog, Evaluation, History, Persistence, Portability, Distribution: 독립 Domain인지 Application Capability인지 검토한다.
- Contexts 및 Research: 콘텐츠 제공 책임과 독립 모델 필요 여부를 검토한다.

후속 후보는 신규 기능 또는 구현 요구사항의 확정을 의미하지 않는다.
