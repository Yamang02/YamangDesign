# YamangDesign — Perceptual Pattern Inventory

- Status: 초기 분류 체계 합의 (2026-11-29). 세부 표현 규칙과 token 계약 미확정.
- [Purpose & Values](./2026-11-29-purpose-and-values-design.md)
- [Design Principles](./2026-11-29-design-principles-design.md)
- [Shared Language](./2026-11-29-shared-language-design.md)
- [Functional Pattern Inventory](./2026-11-29-functional-pattern-inventory-design.md)
- [Methodology](../references/design-systems-kholmatova.md)

## 1. 분류 정책

Perceptual Pattern은 사용자가 인식하는 시각적 의미와 인상을 기준으로 분류한다. Color, Typography, Spacing, Shape, Elevation, Motion 등의 표현 자원은 Design Foundation에서 관리한다. 디자인 사조와 그 표현 체계의 조합은 Style Preset 및 Research에서 관리한다. 동일한 지각적 목적을 여러 표현 자원과 Style로 실현할 수 있도록 한다. Pattern Family는 Token 계층이나 package 경계를 강제하지 않는다.

## 2. 초기 Pattern Family

| ID | Family | 지각적 목적 | 주요 표현 자원 |
| --- | --- | --- | --- |
| PP-01 | Hierarchy | 정보의 중요도 구분 | Typography, Scale, Color |
| PP-02 | Emphasis | 특정 대상에 주목 유도 | Contrast, Weight, Color |
| PP-03 | Grouping | 관련 요소의 관계 인식 | Spacing, Surface, Alignment |
| PP-04 | Separation | 독립적인 정보 및 영역 구분 | Stroke, Gap, Contrast |
| PP-05 | Depth | 공간적 위계와 입체감 인식 | Elevation, Shadow, Material |
| PP-06 | Rhythm | 반복과 공간의 규칙성 형성 | Spacing, Grid, Proportion |
| PP-07 | Affordance | 조작 가능성 인식 | Shape, Stroke, Cursor, Surface |
| PP-08 | State Expression | 대상의 현재 상태 인식 | Color, Opacity, Icon, Motion |
| PP-09 | Continuity | 요소와 상태의 변화 관계 인식 | Motion, Alignment, Transform |
| PP-10 | Character | 디자인의 고유한 시각적 인상 형성 | Typography, Shape, Material, Palette |

초기 taxonomy이며 개별 표현 기법이나 Recipe의 구현 목록이 아니다. 하나의 표현이 복수 Family에 관여할 수 있다. 접근성 및 의미 전달은 Style 또는 Theme 변경 시에도 검증해야 한다.

## 3. 조합 예시

Depth는 Minimal의 부드러운 그림자, Brutalism의 하드 오프셋 및 Stroke, Neumorphism의 양방향 그림자, Glassmorphism의 투명한 Material 및 그림자 등으로 표현할 수 있다. 이는 개념적 예시이며 모든 Style 조합이 같은 수준의 깊이감 및 접근성을 보장한다는 검증 결과가 아니다.

Functional Pattern은 사용자 목적, Perceptual Pattern은 지각적 목적, Recipe는 구체적인 표현 계약을 기술한다. Token은 표현 자원을 참조하기 위한 기술적 단위이다. 동일한 Recipe가 여러 Functional/Perceptual Family를 참조할 수 있다.

## 4. 조사 근거 및 한계

| 근거 | 조사 내용 |
| --- | --- |
| [Style System Review](../design/20-style-system-review.md) | Elevation, Stroke, Material 등의 사조별 표현 및 Radius/Motion/Typography/Density 확장 요구 |
| [Color System](../design/04-color-system.md) | 색상 파생, scale 및 semantic mapping의 기존 설계 |
| [StyleDefinition](../../src/domain/styles/types.ts) | elevation/stroke/material/filter/spatial 표현 슬롯 |
| [Font Lab](../../src/app/pages/labs/FontLab/FontLab.tsx) | Text Style, Type Scale, Font Family |
| [Spacing Lab](../../src/app/pages/labs/SpacingLab/SpacingLab.tsx) | 4px 기반 공간 규격과 context 비교 |
| [Motion Lab](../../src/app/pages/labs/MotionLab/MotionLab.tsx) | Duration, Easing, State Layer |

조사 기준 commit: 9b9a5065827f09b22338a6648eb84226da6d65a5. Grid/Layout 및 Art/Craft는 기존 메뉴와 앞선 구조 조사에 근거한 후보이다. 실제 화면 전수 조사, Art/Craft 세부 표현 분석 및 소비 제품 전체의 시각적 검증은 미수행이다. 기존 설계 문서의 레거시 설명을 현재 코드의 동작과 동일시하지 않는다.

## 5. 후속 설계

Pattern Systemization에서 Functional/Perceptual Family를 실제 사용 맥락, 재사용 가능한 표현 계약, 적용 조건, 예외, 검증 및 대표 Specimen에 연결한다. Foundation의 논리적 영역 분류는 [Token Inventory & Foundation Taxonomy](./2026-11-30-token-inventory-design.md)에서 합의했다. 개별 Token 값과 물리적 계층은 Technical Architecture에서 결정한다.
