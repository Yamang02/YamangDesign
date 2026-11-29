# YamangDesign — Shared Language

- Status: 초기 Shared Language 정의 합의 완료 (2026-11-29). 구체적인 API, 물리적 구조 및 기술 계약은 후속 검증 대상이다.
- [Purpose & Values](./2026-11-29-purpose-and-values-design.md)
- [Design Principles](./2026-11-29-design-principles-design.md)
- [Methodology](../references/design-systems-kholmatova.md)

## 1. As-Is 조사

| 근거 | 현재 의미 및 검토 사항 |
| --- | --- |
| [Token 3-Tier Reference](../design/17-token-3tier-reference.md) | Global + Alias 2-tier를 명시적으로 채택. 외부 배포 시 Component Token 가치 검토. |
| [Token Naming Reference](../design/18-token-naming-reference.md) | --ds- 및 --ui- 구분, semantic role과 원시 scale 구분. 실제 shell namespace와 정합성 검토 필요. |
| [Semantic Mapping](../design/16-semantic-mapping.md) | Palette/Font/Style과 독립적인 매핑 축 제안. 실제 palette 생성과의 책임 경계 검토 필요. |
| [StyleDefinition](../../src/domain/styles/types.ts) | elevation/stroke/material/filter/spatial, 임의 createVars, closed StyleName. 표현 책임과 override 범위 검토 필요. |
| [ThemeTokenSet](../../src/domain/themes/token-set.ts) | Palette + Style 기반 scale/semantic/style/surface vars. Primitive 제외, 생성 로직 중복 및 feedback 결과 불일치 검토 필요. |

## 2. 합의된 정의

### Style

Style은 디자인의 시각적 특성을 구성하는 표현 체계이다. 특정 표면 처리에 한정하지 않는다.

### Style Preset

Style Preset은 Minimalism, Brutalism, Neumorphism 등의 구체적 표현 방향을 재사용할 수 있도록 사전 정의한 구성이다.

Style의 관여 범위에는 Shape, Stroke, Elevation, Material, Typography, Motion, Spatial, Effect 등이 포함될 수 있다. Typography와 Motion은 독립적인 구성이 가능해야 하며 Style Preset은 기본 표현 설정을 제안할 수 있다. 이는 개념적 범위이며 모든 축이 Style 객체에 포함되어야 한다는 의미가 아니다. 중복 정의 및 충돌은 후속 Theme 조합/override 계약에서 결정한다. Preset과 Theme의 물리적 스키마, 기존 StyleName 및 createVars의 변경은 미확정이다.

### Palette 및 Semantic Mapping

| 용어 | 합의된 정의 |
| --- | --- |
| Color | 개별 색상 값 |
| Color Scale | 체계적으로 구성된 색상 단계의 집합 |
| Palette | 복수의 색상 자원 및 Scale의 구성 |
| Semantic Role | 디자인 요소가 담당하는 의미적 역할 |
| Semantic Mapping | 색상 자원을 Semantic Role에 연결하는 규칙 |

Palette와 Semantic Mapping의 책임을 독립적으로 정의한다. Palette는 기본 Semantic Mapping을 권장 설정으로 제안할 수 있으며 소비 제품은 독립적인 Mapping을 선택 또는 교체할 수 있다. Palette 생성과 의미 해석은 논리적으로 구분한다. Mapping의 전체 교체와 부분 override, 적용 우선순위, 누락된 역할과 참조의 오류 처리, Mode별 Mapping은 후속 설계에서 확정한다.

Palette 구성은 Hybrid 방식을 채택한다. 기존 5색 구성을 기본 Preset으로 보존하며 색상 자원의 명칭 및 개수를 고정하지 않는다. 세부 정책은 [Token Inventory & Foundation Taxonomy](./2026-11-30-token-inventory-design.md)를 따른다.

Color Scale은 기존 10단계 기본 Preset 및 사용자 정의 단계 구성을 지원한다. Generated / Explicit / Hybrid 생성 방식을 허용한다. 구체적인 색공간 및 알고리즘은 미확정이며 세부 정책은 [Token Inventory & Foundation Taxonomy](./2026-11-30-token-inventory-design.md)를 따른다.

As-Is: `src/domain/palettes/index.ts`의 createPalette는 색상 파생 및 neutral override와 bgStrategy/default mapping 및 palette mapping 병합을 함께 수행한다. 이 결합은 후속 정비 대상이다. 기존 preset의 디자인 의도는 보존한다.

### System Color

System Color는 Error, Warning, Success, Info 등의 기능적 의미를 표현하기 위한 색상 자원이다. System Color Palette는 브랜드 Palette와 독립적으로 구성하고 Theme 구성 시 선택 또는 교체할 수 있도록 한다.

System Color Palette는 색상 자원을 제공하며 Semantic Mapping은 해당 자원을 의미적 역할에 연결한다. 브랜드 Palette에서 System Color의 값을 파생하도록 강제하지 않는다. 기본 System Color Preset을 제공할 수 있다.

As-Is: [system-colors.ts](../../src/domain/tokens/global/system-colors.ts)는 default 및 muted preset과 50/500/700 scale을 정의한다. [system color variables](../../src/domain/tokens/system-colors.ts)와 [ThemeTokenSet](../../src/domain/themes/token-set.ts)은 각각 --sys-color-* 및 --ds-color-feedback-* 경로를 제공한다. 동일 의미의 색상 자원과 mapping을 일관되게 해석하도록 정비한다.

System Color의 기본 scale 구성, namespace 통합 여부, Mode별 mapping, override 순서 및 구체적인 색상값은 후속 Token Architecture에서 확정한다. 이 합의는 기능적 의미를 색상만으로 전달하거나 접근성 검증 없이 조합을 허용하는 것을 의미하지 않는다.

### Theme / Mode / Preset

| 용어 | 합의된 정의 |
| --- | --- |
| Theme | 하나의 디자인 표현 환경을 구성하는 자산의 조합 |
| Mode | 표현 환경에 대응하기 위한 조건별 구성 |
| Preset | 재사용할 수 있도록 사전 정의된 디자인 구성 |
| Resolved Theme | 모든 구성 및 Mapping이 해석된 최종 디자인 데이터 |

Theme Definition은 Palette, System Color Palette, Style, Semantic Mapping, Typography, Density 등의 구성 및 참조를 표현한다. Theme Resolution은 선택된 Mode와 override 및 Mapping을 해석하여 Resolved Theme을 생성한다. 정적 CSS, TypeScript API 및 JSON export는 동일한 해석 계약을 기반으로 한다.

Mode는 독립적인 완성 Theme을 강제하지 않으며 Semantic Mapping에만 제한되지 않는다. Light / Dark 등의 조건에서 필요한 Theme 구성의 일부를 변경할 수 있다. 색상, Shape, Elevation, Material, Stroke 등이 변경 대상이 될 수 있다. 동일 Theme의 정체성과 의미적 역할을 유지한다.

Preset은 특정 디자인 계층에 한정되지 않는다. Palette Preset, System Color Preset, Style Preset, Mapping Preset, Typography Preset, Theme Preset 등의 사전 정의 구성을 포함한다. 소비 제품은 검증된 Theme Preset을 사용하거나 개별 자산을 조합할 수 있다.

위 구성 요소는 개념적 책임을 나타내며 필수 필드나 물리적 객체 구조를 확정하지 않는다. Theme Resolution의 논리적 우선순위는 Foundation Defaults → Preset → Theme → Mode → Override로 합의했다. 세부 정책은 [Library Distribution Architecture](./2026-11-29-library-distribution-design.md) §3.2를 따른다. Resolver 오류 및 진단의 상위 정책도 같은 문서 §3.3에서 합의했다. Mode별 Mapping, 세부 병합 규칙, 구체적 진단 계약 및 실제 CSS scope 적용은 후속 설계 대상이다.

### Typography / Density / Spacing / Control Size

| 용어 | 합의된 정의 |
| --- | --- |
| Typography | 독립적으로 구성 가능한 문자 표현 및 정보 위계 체계 |
| Base Unit | 공간 및 크기 규격을 구성하는 기본 단위 |
| Spacing Scale | Base Unit을 기반으로 체계화한 공간 자원 |
| Density | UI 전반의 의미적 역할별 공간 및 크기 규격을 결정하는 구성 |
| Control Size | 선택된 Density 내에서 개별 조작 요소의 상대적 크기를 선택하는 규격 |

Spacing 및 Size Scale은 4px 기반 기본 Preset을 제공하되 Base Unit을 고정하지 않는다. 모든 배수를 token으로 제공하거나 등비수열을 강제하지 않는다. Density는 의미적 역할별 Mapping을 기본으로 하고 필요한 영역에는 Scaling을 허용하는 Hybrid 방식을 채택한다.

Density와 Control Size를 완전히 독립적인 축으로 취급하지 않는다. Density가 Control Size의 기본 규격 및 상대적 크기 범위를 결정한다. Small / Default / Large 등의 선택은 해당 Density 안에서 해석된다. Density는 Control Height뿐 아니라 Row Padding, Field Gap, Panel Padding 등의 공간 표현에 관여한다. Typography는 독립적으로 구성 가능하며 Style Preset은 Typography 및 Density의 권장 설정을 제안할 수 있다. Border Width는 공간 밀도와 별도의 규격으로 취급한다.

최소 조작 영역, 가독성 및 접근성 제약은 Density나 Base Unit 변경으로 무효화되지 않는다. 실제 Scale 단계, CSS 단위, Density 및 Control Size의 이름과 값, 예외 Scaling의 허용 범위 및 검증 정책은 후속 Token Architecture에서 결정한다. 논의 중 제시된 픽셀값은 설명용 예시이며 확정 token 값이 아니다.

### Primary Mechanism 및 Specimen 정책 (합의)

Native HTML + React Aria Components(RAC)를 Workbench의 기본 구현 체계로 선정한다. 단순 표현 및 동작은 Native HTML을 우선하며, 복합 상호작용은 RAC를 우선한다. Workbench 자체 UI에도 동일 정책을 적용한다. Recipe마다 하나의 대표 Specimen을 유지하고 Radix, Base UI 등은 Anatomy, State, Interaction, Accessibility, Composition 또는 Integration에서 실질적인 연구 가치가 있을 때만 추가한다. 단순 API 문법 차이로 중복 구현하지 않는다. 표현 검증은 Recipe 단위, 동작 연구는 Mechanism 단위로 수행한다. RAC의 API 및 data attribute는 YamangDesign의 공용 표현 계약으로 강제하지 않는다. 외부 배포 Library의 실행/peer dependency에 Headless UI를 포함하지 않으며 소비 제품은 Mechanism을 자유롭게 선택한다. 실제 통합 검증과 개별 Specimen 선정은 후속 Functional Pattern Inventory 및 구현 계획에서 진행한다.

### Functional Pattern 및 분류 관점 (합의)

Functional Pattern은 반복되는 사용자 요구 및 기능적 목적을 기준으로 정의한다. Functional Pattern, Surface, Composition, Mechanism은 독립적인 분류 관점이다. 초기 14개 Family와 사례는 [Functional Pattern Inventory](./2026-11-29-functional-pattern-inventory-design.md)를 따른다. 세부 Recipe 계약과 나머지 용어는 후속 인벤토리에서 검증한다.

### Perceptual Pattern 및 분류 관점 (합의)

Perceptual Pattern은 사용자가 인식하는 시각적 의미와 인상을 기준으로 분류한다. 표현 자원 및 Style Preset과 구분하며 하나의 지각적 목적을 여러 표현 자원과 Style로 실현할 수 있도록 한다. 초기 10개 Family는 [Perceptual Pattern Inventory](./2026-11-29-perceptual-pattern-inventory-design.md)를 따른다.

### Variant (합의)

Variant는 동일한 표현 대상의 선택 가능한 표현 방식이며 의미적 표현 축으로 구성한다. Emphasis, Intent, Appearance, Size는 축의 예시이다. 검증된 권장 조합은 Variant Preset으로 일원화한다. Recipe가 정의한 축의 자유로운 조합 및 Preset의 부분 변경을 허용하며 미적 선호만으로 제한하지 않는다. Constraint는 접근성 및 기술적으로 필요한 경우에만 정의한다. Visual State와 구분하며 모든 Recipe에 동일 축을 강제하지 않는다. 세부 계약은 [Pattern Systemization](./2026-11-29-pattern-systemization-design.md)에서 검토한다.

### Anatomy / Visual State (합의)

Anatomy는 UI를 구성하는 의미 있는 표현 영역이며 Recipe별 필요한 영역을 정의한다. Visual State는 실제 UI 상태에 대응하는 표현 조건이며 공통 의미 체계에서 Recipe별 필요한 상태를 선택한다. 복수 상태의 동시 적용을 허용하고 충돌하는 표현 속성은 Recipe별 처리 규칙으로 해결한다. 특정 DOM 구조, Component 계층 및 Headless UI 상태 모델을 강제하지 않는다. 실제 Mechanism Binding은 소비 제품의 책임이다. 세부 계약은 [Pattern Systemization](./2026-11-29-pattern-systemization-design.md)을 따른다.

### Recipe / Composition (합의)

Recipe는 표현 대상의 시각적 규칙이며 디자인 자원을 구체적인 UI 표현에 연결한다. Composition은 표현 대상 간의 배치 및 관계 규칙이다. 하나의 표현 대상은 두 책임을 모두 가질 수 있다. 자산의 크기나 복잡도에 따라 분류하거나 물리적 파일 및 Package 분리를 강제하지 않는다. 세부 계약은 [Pattern Systemization](./2026-11-29-pattern-systemization-design.md)을 따른다.

### Token (합의)

Token은 식별 가능한 이름을 가진 재사용 가능한 디자인 값 또는 참조이다. 세 계층은 디자인 결정의 의미와 변경 범위를 기준으로 구분한다.

| 계층 | 책임 |
| --- | --- |
| Primitive Token (기존 Global의 기초 자원) | 재사용 가능한 기초 디자인 값 |
| Semantic Token | 공통된 의미적 디자인 결정 |
| Component Token | 특정 표현 대상의 독립적인 디자인 결정 및 변경 지점 |
| Local Value (Token 계층 아님) | 외부에 노출할 필요가 없는 구현 값 |

세 계층을 정의하되 모든 계층의 참조를 강제하지 않는다. Recipe는 Semantic Token을 직접 참조할 수 있으며 Spacing, Radius 등 기초 규격 자체가 의미 있는 자원은 Primitive Token을 직접 참조할 수 있다. Component Token은 특정 표현 대상의 독립적인 변경 지점이 필요한 경우에만 도입한다. 단순히 값이 같거나 참조를 추가할 수 있다는 이유로 Token을 생성하지 않는다. 예: 공통 action background를 Button이 그대로 사용하고 독립적인 변경 필요성이 없다면 별도의 button background Token을 생성하지 않는다. Button만의 변경 계약이 필요할 경우 Component Token을 도입한다. 물리적 namespace, public/private 계약, 참조 검증 및 구체적인 Token inventory는 후속 Technical Architecture에서 결정한다.

### Realization (합의)

| 용어 | 합의된 정의 |
| --- | --- |
| Component | 실제 UI를 렌더링하는 구현 단위 |
| Mechanism | UI의 기능과 상호작용을 실현하는 구현 방식 |
| Integration | 표현 계약과 실제 구현체를 연결하는 작업 및 결과 |
| Specimen | 디자인 표현 및 실제 동작을 검증하기 위한 표본 구현 |

Integration은 Anatomy, Variant, Visual State 등의 표현 계약을 실제 구현체에 연결한다. 별도의 Adapter 또는 Wrapper를 강제하지 않으며 CSS Class 및 Attribute 연결만으로 충분할 수 있다. Specimen은 Component의 별도 계층이 아니라 검증 목적의 구현이다. 소비 제품은 실제 Component와 Mechanism을 소유한다. Workbench는 Native HTML + RAC를 기본으로 대표 Specimen을 제공하고 필요한 경우에만 다른 Mechanism을 연구한다. 배포 Library에 해당 실행 의존성을 포함하지 않는다.

## 3. 후속 검토

초기 Shared Language 정의는 합의 완료이다. Pattern Specification의 최소 구성 및 명세 책임을 [Pattern Systemization](./2026-11-29-pattern-systemization-design.md)에서 합의했다. 대표 Specimen 선정 및 검증 기준도 같은 문서에서 합의했다. 초기 구현/배포 전략은 Vertical Slice로 합의했다. Foundation 분류와 Palette 구성을 합의했다. Color Scale 단계 및 생성 방식을 합의했다. Foundation 세부 자원 설계 및 색상 생성 실험은 Vertical Slice 구현 계획 및 검증으로 이관한다. Definition / Resolver / Theme의 상위 계약을 합의했다. 다음 안건은 통합 Presentation / CSS / Export 설계이다. 실제 사례와 검증에서 용어의 적합성을 재검토할 수 있다. [설계 인계 문서](./2026-11-29-library-architecture-handoff.md)를 참조한다.
