# YamangDesign — Token Inventory & Foundation Taxonomy

- Status: Foundation 논리적 분류 합의 완료 (2026-11-30). Color Palette 구성(Hybrid) 합의 완료 (2026-11-30). Color Scale 단계 및 생성 방식 합의 완료 (2026-11-30). Foundation별 세부 자원 및 값은 Vertical Slice 구현 계획 및 검증으로 이관 (2026-11-30). 기술 계약 미확정.
- As-Is 조사 기준: `b3b400afe0bdc5abeaf9c0c199c302c7fabfc15f`.
- [Library Distribution Architecture](./2026-11-29-library-distribution-design.md)
- [Pattern Systemization](./2026-11-29-pattern-systemization-design.md)

## 1. Foundation 논리적 분류 (합의)

| 영역 | 표현 자원 및 구성 예시 |
| --- | --- |
| Color | Palette, Color Scale, System Color, Semantic Color |
| Typography | Font, Type Scale, Weight, Text Style |
| Space & Size | Base Unit, Spacing, Size, Density |
| Shape | Radius, Stroke, Geometry |
| Surface | Elevation, Material, Opacity, Effect |
| Motion | Duration, Easing, Transition |

Layout(Grid, Breakpoint 등)과 Layering(Stacking, Z-index 등)은 별도의 Composition 및 Presentation 규격으로 관리한다. 기존 자산을 제거하거나 배포 대상에서 제외한다는 의미가 아니다.

Foundation은 표현 자원, Perceptual Pattern은 지각적 목적, Style은 시각적 특성, Composition은 배치 및 관계, Recipe는 구체적인 UI의 시각적 규칙을 담당한다. 위 분류는 논리적인 자원 분류이며 Token 계층, 물리적 파일 또는 Package 경계를 강제하지 않는다. Theme 구성의 논리적 독립성도 유지한다.

## 2. 분류 참고 자료

- [Atlassian Foundations](https://atlassian.design/foundations): 표현 영역 분류 참고.
- [Adobe Spectrum Design Tokens](https://spectrum.adobe.com/page/design-tokens/): Token 분류 참고.
- [Chakra UI Tokens](https://chakra-ui.com/docs/theming/tokens): 기술적 자원 분류 참고.
- [DTCG Format 2025.10](https://www.designtokens.org/tr/2025.10/format/): 데이터 타입 및 교환 형식 참고. Foundation taxonomy를 규정하는 표준으로 간주하지 않는다.

6개 영역은 위 사례와 기존 코드에 기반한 YamangDesign 자체 분류이다. 외부 시스템의 분류를 그대로 채택하지 않는다.

## 3. As-Is 조사 기록

| 조사 대상 | 확인 결과 |
| --- | --- |
| src/domain/tokens/global/ | spacing 21단계, control height 5단계, icon size 3단계, radius 7단계, border width 4단계, elevation 6종, typography, motion, grid, breakpoint, z-index 및 system color 정의 |
| src/domain/themes/token-set.ts | buildTokenSet/buildThemeAndTokenSet 생성 로직 중복; system preset 선택 시 Theme feedback 객체와 CSS feedback 값 불일치 가능 |
| src/domain/palettes/index.ts | 색상 파생과 semantic mapping 해석 결합 |
| src/app/providers/ThemeProvider.tsx | primitive/typography CSS 변수 생성, 전체 palette/style 변수의 -global alias 생성, root 주입 |
| src/shared/styles/sys-variables.css | 정적 system color 고정값과 동적 feedback 경로 병존 |
| src/shared/styles/shell-variables.css | shell, admin demo 및 component-size 규격 혼재 |
| src/domain/tokens/ui/index.ts | dark 기반 shell 정의와 light 기반 shell CSS의 불일치 |
| src/domain/constants/component-tokens.ts | Component별 기존 semantic token 참조 목록. 독립 Component Token 정의와 구분 필요 |
| Button/Input/Select/Card CSS | 기초 및 의미 Token 직접 소비. Input은 --sys-color-error 참조; Select는 component-size 참조 |
| ComponentInspector/TokenLab CSS | --ds-component-size-* 이름을 가진 Workbench 전용 규격 소비 |

이 조사는 주요 선언, 생성 및 소비 경로의 정적 확인 결과이다. 전체 Token별 참조 횟수, 미사용 및 하드코딩 전수 조사, 실행 검증은 미완료이다.

## 4. Color Foundation — Palette 구성 (합의, 2026-11-30)

Hybrid 방식을 채택한다. 기존 Primary / Secondary / Accent / Neutral / Sub의 5색 구성은 기본 Palette Preset으로 보존한다. 소비자는 색상 자원의 명칭과 개수를 자유롭게 정의할 수 있다. 기존 5색 구성은 모든 Palette의 필수 구조가 아니며 고정 enum으로 제한하지 않는다.

Semantic Mapping은 선택된 Palette에서 필요한 색상 자원을 참조하고 해석한다. Palette와 System Color Palette 및 Semantic Mapping의 논리적 독립성은 기존 합의를 유지한다. 참조 유효성, 누락 처리, 기본값 및 override 정책은 후속 기술 설계에서 결정한다.

Scale 구성 및 생성 방식은 다음 절을 따른다.

## 5. Color Foundation — Color Scale 구성 및 생성 방식 (합의, 2026-11-30)

Scale 단계는 Hybrid 방식으로 구성한다. 기존 50, 100, 200, 300, 400, 500, 600, 700, 800, 900의 10단계를 기본 Scale Preset으로 제공한다. 소비자는 단계의 명칭과 개수를 자유롭게 정의할 수 있다. 모든 Palette 및 Scale에 동일한 단계 구조를 강제하지 않는다.

| 생성 방식 | 책임 |
| --- | --- |
| Generated | 기준 색상과 생성 규칙으로 단계별 색상 파생 |
| Explicit | 단계별 색상값 직접 정의 |
| Hybrid | 자동 생성 결과의 일부 단계 수정 |

세 가지 방식 모두 허용한다. 사용자 정의 Scale은 Semantic Mapping에서 명시적으로 참조한다. 기본 Preset의 단계 명칭은 기존 호환성을 고려하되 실제 값과 생성 알고리즘은 후속 설계에서 결정한다. 색공간, gamut 처리, 생성 파라미터, 부분 변경의 구체적 해석 계약은 미확정이다.

## 6. Color Foundation — 생성 색공간 참고 및 설계 방향

[Color Spaces & Scale Generation](../references/color-spaces-and-scale-generation.md)에 OKLCH의 지각적 특성, HSL과의 차이, Gamut Mapping, W3C 및 Material HCT 사례를 정리했다. OKLCH 기반 기본 생성기 및 설정 가능한 Anchor/Lightness/Chroma/Hue 규칙을 권장 방향으로 기록한다. 구체적 알고리즘, 출력 gamut, 기존 HSL 호환성 및 생성 파라미터는 비교 검증 후 결정한다.

## 7. 후속 설계 (범위 축소 합의, 2026-11-30)

상위 Foundation 분류, Palette 및 Scale 확장 정책을 유지한다. 기존 구조를 초기 근거로 활용한다. Foundation별 구체적인 Token 목록과 값, 개별 Semantic Mapping, 색상 생성 알고리즘 및 실험, 남은 전수 인벤토리는 Vertical Slice 구현 계획 및 검증에서 필요한 범위부터 진행한다. OKLCH는 권장 방향으로 유지하되 실제 생성 실험은 보류한다. 접근성 및 기술적 필수 제약은 유지한다.

다음 안건은 통합 Definition / Resolver / Theme 설계이다. 상위 참조 및 해석 계약에 필요한 범위만 확정한다. [설계 인계 문서](./2026-11-29-library-architecture-handoff.md)를 따른다.
