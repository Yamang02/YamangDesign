# Product Domain

- 상태: 상위 Domain 분석 합의 완료 (2026-12-02); 세부 모델은 후속 설계 대상. 논리적 의미와 소유권을 정의하며 물리 모듈, Aggregate, 저장 Schema를 확정하지 않는다.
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

Token 계층별 정의 소유권은 §9를 따른다. Style 및 Preset의 소유권은 §10을 따른다. Domain 간 관계는 §11을 따른다. Layout과 Layering은 기존 taxonomy에 따라 각각 Composition 및 Presentation 규격으로 다루며 Foundation에 일괄 포함하지 않는다.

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

## 5. Asset Governance — 공통 Domain Policy (합의, 2026-12-02)

Asset Governance는 독립 Domain이 아닌 Foundation, Theme, Pattern, Composition에 적용되는 공통 Domain Policy로 정의한다. 각 디자인 Domain은 자신이 정의하는 자산의 의미, 식별, 참조, 상태 및 정본을 소유한다. Governance는 공통 성숙도, 공개 및 배포 자격, 검증 증거와 호환성 정책을 제공한다.

| 정책 | 적용 의미 |
| --- | --- |
| Asset Lifecycle | Experimental / Candidate / Stable 성숙도 및 진입 조건 |
| 공개 및 배포 자격 | 사이트 공개, Stable/Experimental 소비 채널, 정식 Package 편입을 독립 판단 |
| 검증 | 자산의 책임에 해당하는 필수 검증 및 Integration 증거 |
| 참조 완결성 | 해당 소비 채널에 필요한 참조의 유효성과 완결성 |
| 호환성 | Package 단위 SemVer, Deprecation 및 제거 |

자산마다 동일한 검증 목록을 강제하지 않는다. 각 Domain은 자신의 불변 조건과 소비 계약을 검증하고 공통 Governance는 그 결과에 따라 자격을 판단한다. Stable 승격 및 정식 Package 편입은 별도 사용자 결정을 유지한다. Catalog, Manifest 및 배포 산출물은 자산 정본을 소비하며 독립적인 자산 정본을 만들지 않는다.

현재 별도의 런타임 자산 관리 및 승격 시스템을 도입하지 않는다. 공통 Policy라는 분류는 중앙 Registry, 공통 Asset Entity, 상속 계층 또는 별도 Service/Package를 강제하지 않는다. 구체적인 metadata 등록·검증·빌드 방식은 후속 설계에서 결정한다.

상세 정책은 [Asset Governance](../plans/2026-11-30-asset-governance-design.md) 및 [Package Release Policy](../plans/2026-12-01-package-release-policy-design.md)를 따른다. Authoring Document의 편집 생명주기는 Asset Lifecycle과 별개다. Research Lab의 구현 면제와 공개 제한은 유지하며 Library에 편입할 때 대상 Domain 및 Governance의 정책을 적용한다.

## 6. Evaluation — Application Capability (합의, 2026-12-02)

Evaluation은 독립 Domain으로 승격하지 않는다. Preview, Comparison, Inspector 및 Validation을 통해 디자인 정의와 사용자 작업물의 실제 표현을 확인하고 각 Domain의 검증 정책을 적용하는 Application Capability로 분류한다.

| 검증 대상 | 정책 소유자 |
| --- | --- |
| Palette 및 Scale 유효성 | Foundation |
| Resolution 및 Mapping | Theme |
| Variant 및 Visual State | Pattern |
| 배치 및 계층 관계 | Composition |
| 사용자 문서 유효성 | Authoring |
| 공개 및 배포 자격 | Asset Governance 공통 Policy |

Evaluation은 검증 정책을 재정의하지 않는다. 순수한 디자인 해석 및 규칙의 검증은 해당 Domain에 남기며 브라우저의 실제 표현 검사는 Application이 필요한 실행 환경을 활용해 수행한다. Resolver의 기대값과 대상 요소의 실제 적용값을 구분한다. 해석 성공과 필수 접근성 검증 통과도 구분한다.

Preview/Comparison 조건 및 검사 대상은 문서 정본과 구분되는 Application 상태로 취급한다. 동일 Composition에 대해 A/B의 Theme, Mode, Density, logical viewport, local override 조건을 독립적으로 유지한다. Split/Switch 등 표시 방식의 변화가 비교 조건 또는 문서 내용을 변경하지 않는다. 비교 조건은 Composition에 귀속되는 평가 설정으로 저장 및 복원하며 편집 History와 구분한다. 구체적인 제품 정책은 [Product Behavior](behavior.md) §6.2를 따르며 물리 저장 및 상태 소유권은 후속 기술 설계에서 결정한다.

Evaluation은 Library 상세, Theme Studio, Playground 등 필요한 Surface에서 사용한다. 모든 Surface가 동일한 기능과 UI를 제공해야 한다는 뜻은 아니다. 별도의 평가 결과물 Entity, 평가 이력, 범용 DOM 검사 도구를 선제 도입하지 않는다. Asset Governance의 Integration 검증 기록은 기존 정책에 따라 관리하며 이와 구분한다.

상세 동작은 [Workbench Surface Contract](../plans/2026-12-02-workbench-surface-contract-design.md) §6, [Workbench IA](../plans/2026-11-29-workbench-ia-design.md), [Library Distribution](../plans/2026-11-29-library-distribution-design.md) §3.3 및 Asset Governance를 따른다. 구체적인 API, 렌더링 구성 및 Infrastructure 경계는 후속 설계에서 결정한다.

## 7. 기타 Capability 및 콘텐츠 영역 (합의, 2026-12-02)

| Capability | 책임 | 정본 또는 정책 소유자 |
| --- | --- | --- |
| Catalog | 자산 조회, 분류, 검색 및 탐색을 위한 읽기 모델 제공 | 각 디자인 Domain 및 Asset Governance |
| Portability | 사용자 작업물의 Import/Export 실행 | Authoring 및 참조 대상 디자인 Domain |
| Distribution | 배포 자산 선정, 공개 계약 검증, 산출물 생성 및 Release | 각 디자인 Domain 및 Asset Governance |

위 Capability는 독립 Domain으로 승격하지 않는다. Catalog는 자산 metadata와 정의의 독립 정본을 만들지 않는다. Portability는 사용자 작업물의 파일 교환을 담당하며 브라우저 Persistence 및 Library Package 배포와 구분한다. Import의 문서 유효성, 참조 검사 및 변경 정책은 Authoring과 해당 디자인 Domain에 귀속한다.

Distribution은 Workbench Runtime의 사용자 편집 기능과 분리되는 Build/Release Capability다. 기존 단일 배포 Package와 CSS/TS/JSON 공개 소비 계약, Stable 및 Experimental 채널, 참조 완결성, SemVer 정책을 유지한다. 실제 Publish는 별도 승인을 요구한다.

Contexts와 Research는 정적으로 관리되는 콘텐츠 제공 영역으로 분류한다. 이는 작성된 코드와 콘텐츠가 Repository에서 관리된다는 의미이며 정적인 화면만 허용한다는 의미가 아니다. Contexts는 대표 사용 사례와 선택적 Controls/비교 표현을 제공한다. Research는 Craft 및 Art와 독립 Lab의 자유로운 렌더링·Interaction을 허용한다. 별도의 콘텐츠 편집기, CMS, 관리 Domain, 서버를 도입하지 않는다. 기존 콘텐츠 공개 및 Lab 면제 정책을 유지한다.

상세 IA와 콘텐츠 역할은 [Workbench IA](../plans/2026-11-29-workbench-ia-design.md) §4.9–4.13, 배포는 [Library Distribution](../plans/2026-11-29-library-distribution-design.md), 사용자 작업물 교환은 [Workbench Surface Contract](../plans/2026-12-02-workbench-surface-contract-design.md) §7을 따른다.

## 8. 상위 Domain 분류 정리 (합의, 2026-12-02)

| 분류 | 구성 |
| --- | --- |
| 디자인 Domain | Foundation, Theme, Pattern, Composition |
| 사용자 작업물 Domain | Authoring |
| 공통 Domain Policy | Asset Governance |
| Runtime Application Capability | Catalog, Evaluation, History, Persistence, Portability |
| Build/Release Capability | Distribution |
| 콘텐츠 영역 | Contexts, Research (Lab 포함) |

5개 논리적 Domain의 상위 분류를 확정한다. 문서 상태 전이, 불변 조건과 세부 모델은 후속 분석 대상이다. 이 분류는 물리적 Package, 모듈 또는 Bounded Context의 일대일 분리를 승인하지 않는다.

## 9. Token 소유권 (합의, 2026-12-02)

Token은 독립 Domain이 아닌 해당 디자인 결정의 소유 Domain에 귀속한다. Token 계층별 기본 정의의 소유권은 다음과 같다.

| Token 계층 | 정의 소유 Domain | 책임 |
| --- | --- | --- |
| Primitive Token | Foundation | 재사용 가능한 기초 디자인 값 및 참조 |
| Semantic Token | Theme | 공통 의미적 디자인 결정과 Mapping |
| Component Token | Pattern 또는 Composition | 특정 표현 대상의 독립적인 디자인 결정 및 변경 지점 |

Component Token의 소유권은 시각적 표현과 배치·관계 중 해당 결정의 책임에 따라 구분한다. 예를 들어 Button의 독립적인 배경색 변경 지점은 Pattern, Grid의 독립적인 간격 규격 변경 지점은 Composition에 귀속한다. 단순히 참조가 가능하다는 이유로 Component Token을 추가하지 않는다. Local Value는 Token 계층이 아니며 해당 구현에서 관리한다.

Theme은 각 Domain이 소유하는 Token 정의를 참조하여 최종 값을 해석한다. 정의 소유권과 최종 값의 Resolution 책임을 구분한다. Theme Resolution의 기존 우선순위와 진단 정책을 유지하며 Theme이 각 Domain의 Token 정의를 중복 소유하지 않는다. Authoring은 사용자 문서의 Token 설정 및 Override를 소유하고 원본 자산 정의를 변경하지 않는다.

기존 [Shared Language](../plans/2026-11-29-shared-language-design.md)의 Token 정의와 [Pattern Systemization](../plans/2026-11-29-pattern-systemization-design.md) §5의 직접 참조 허용 정책을 유지한다. 모든 계층의 순차 참조, 모든 Token의 Component Token 래핑 또는 개별 Token Entity를 강제하지 않는다. Foundation taxonomy는 표현 자원의 분류이며 Token 정의 소유권과 동일한 분류로 해석하지 않는다. Namespace, 구체적 Token 목록, 개별 참조 계약 및 Resolution 구현은 후속 설계에서 결정한다.

## 10. Style / Theme / Preset / Override (합의, 2026-12-02)

| 개념 | 의미 |
| --- | --- |
| Theme | 전체 디자인 표현 환경을 구성하는 자산의 조합 |
| Style | 일관된 시각적 특성 및 표현 방향 |
| Preset | 재사용할 수 있도록 사전 정의한 구성 |
| Override | 특정 설정에 대한 명시적인 변경 |

Style과 Theme의 구분 기준은 변경 범위의 크기나 속성 개수가 아니라 디자인 결정의 목적이다. 특정 배경색을 직접 변경하는 행위는 Override의 예이며 Brutalism 등의 표현 방향을 실현하기 위한 일관된 디자인 결정은 Style의 예이다. Style은 Shape, Stroke, Elevation, Material, Typography, Motion 등 여러 표현 축에 관여할 수 있다. 특정 자원이나 표면 처리에 한정하지 않는다.

Style Preset은 표현 방향을 재사용하기 위한 사전 정의 구성이다. Theme Preset은 전체 표현 환경의 권장 구성을 제공한다. Preset은 특정 Domain이나 디자인 계층에만 종속되는 의미가 아니다. 기존 [Shared Language](../plans/2026-11-29-shared-language-design.md)의 정의를 유지한다.

Preset의 소유권은 구성 대상에 따라 결정한다.

| Preset | 소유 Domain |
| --- | --- |
| Palette, Typography Preset | Foundation |
| Style, Density, Mapping, Theme Preset | Theme |
| Variant Preset | Pattern |
| Layout Preset | Composition |

Preset은 사전 정의된 구성 데이터이며 유효성은 구성 대상 Domain의 규칙에 따른다. Style은 표현 방향이라는 의미적 개념으로 유지하고 Style Preset은 Theme의 표현 설정 조합으로 정의한다. Preset의 의미와 적용 원칙은 공통으로 유지하며 구성 대상의 데이터 구조 및 유효성 규칙은 개별 책임에 맞게 정의한다. 사용자 문서의 변경은 Authoring의 책임이다.

기술적 표현 방식은 [Development Architecture](../dev/architecture.md) §5를 따른다. 구체적인 부분 구성의 적용, 병합, 충돌 및 Override 계약은 후속 Behavior/Constraints 및 기술 설계에서 구체화한다.

## 11. Domain 간 의미 관계 (합의, 2026-12-02)

Foundation은 독립적인 표현 자원과 생성 규칙을 제공한다. Theme, Pattern, Composition은 이를 활용하며 서로의 공개 디자인 계약을 참조할 수 있다. Authoring은 사용자 작업물의 의미와 유효성에 필요한 디자인 Domain을 활용한다. 디자인 정의는 Authoring에 의존하지 않는다.

Pattern 및 Composition은 Theme의 Semantic Token을 참조할 수 있고 Theme은 각 Domain의 Component Token 정의를 입력으로 해석할 수 있다. 이러한 의미적 참조와 구현 의존 방향을 구분한다. 자산의 정의 소유권을 이동하거나 정본을 중복 관리하지 않는다. Palette의 권장 Semantic Mapping 참조 등 기존 공개 계약을 유지한다.

구현 의존 방향 및 조합 원칙은 [Development Architecture](../dev/architecture.md) §7을 따른다.
