# Color Spaces & Scale Generation — Research Reference

- 조사일: 2026-11-30
- 목적: YamangDesign Color Foundation의 생성 색공간 및 Scale 알고리즘 설계 근거.
- 이 문서는 학습 및 조사 자료이다. 세부 알고리즘의 구현 계약이나 검증 완료를 의미하지 않는다.

## 1. 색공간의 차이

| 색공간 | 구성 | 설계 관점 |
| --- | --- | --- |
| sRGB | Red, Green, Blue | 웹 출력 및 호환성 기준으로 활용 가능 |
| HSL | Hue, Saturation, Lightness | 직관적인 색상 조작. 동일 L이 동일한 지각적 밝기를 보장하지 않는다. |
| CIE LCH | Lightness, Chroma, Hue | CIELAB의 원통 좌표계. 지각 기반 색상 조작을 위한 모델. |
| Oklab / OKLCH | Oklab의 L,a,b / OKLCH의 L,C,h | 지각적 균일성을 개선하도록 설계된 모델. OKLCH는 색조, 밝기, 색상 강도를 분리해 제어하기에 적합하다. |

OKLCH의 L은 지각적 밝기의 근사치, C는 중성색에서 벗어난 정도, h는 색상환 각도이다. L은 일반적으로 0~1 또는 0~100%로 표현한다. C는 HSL saturation과 동일하지 않다. 무채색에서는 hue가 의미를 잃는다. 동일 L의 두 색이 정확히 같은 밝기로 보이거나 같은 WCAG 대비를 만족한다는 보장은 없다.

## 2. 읽을 자료

| 자료 | 권장 읽기 범위 및 근거 |
| --- | --- |
| [Björn Ottosson — A perceptual color space for image processing](https://bottosson.github.io/posts/oklab/) | Oklab 원저자의 설계 목적, 지각 모델 비교, 색공간 변환. 먼저 읽을 자료. |
| [W3C CSS Color Module Level 4](https://www.w3.org/TR/css-color-4/) | §7 HSL, §9.2 Oklab/OkLCh, §9.4 CSS 표기, §13 interpolation, §14 gamut mapping, §19 변환 예제. 확인한 문서는 Candidate Recommendation Draft로 변경 가능. |
| [Material Color Utilities — Dynamic Color Scheme](https://github.com/material-foundation/material-color-utilities/blob/main/concepts/dynamic_color_scheme.md) | HCT(Hue/Chroma/Tone) 기반 tonal palette와 색상 역할 연결의 별도 사례. HCT는 OKLCH와 동일한 색공간이 아니다. |

## 3. Gamut Mapping

색공간이 표현할 수 있는 색과 출력 장치/출력 색공간이 표현할 수 있는 색의 범위는 다르다. 예를 들어 OKLCH에서 정한 밝기와 색조의 조합에 높은 Chroma를 적용하면 sRGB 범위를 벗어날 수 있다. CSS Color 4 §14에서는 색조와 밝기를 최대한 유지하면서 Chroma를 낮추는 방식과 그 개선 알고리즘을 소개한다. RGB 채널을 단순 clipping하는 방식은 색조나 밝기를 바꿀 수 있다.

출력 대상(sRGB, Display P3 등), gamut mapping 알고리즘, 정밀도 및 직렬화는 별도 결정해야 한다. 브라우저 자체의 gamut 처리와 순수 TS Resolver 결과를 무조건 동일하다고 가정하지 않는다.

## 4. YamangDesign 적용 방향 (설계 제안과 근거 구분)

- 기본 생성 색공간으로 OKLCH를 권장한다. W3C가 특정 UI Scale 생성 알고리즘을 규정하는 것은 아니다.
- Anchor 위치, 단계별 Lightness, Chroma 변화, Hue 변화, 출력 gamut을 설정 가능한 생성 규칙으로 검토한다. 기준색을 반드시 500에 배치하지 않는다.
- 기존 HSL 파생 방식 및 실제 기존 Preset의 시각적 의도 보존 여부를 비교 검증한다.
- Generated / Explicit / Hybrid의 기존 합의를 유지한다. 모든 색상 자산을 OKLCH 생성 결과로 강제하지 않는다.
- Scale의 지각적 균일성은 접근성을 보증하지 않는다. Semantic Mapping 및 실제 UI의 전경/배경 조합, 상태별 대비는 별도 검증한다.

## 5. 후속 연구 항목 (미검증)

기존 HSL 대비 OKLCH 생성 결과를 비교한다. 다양한 hue, 무채색, 고채도, 밝고 어두운 anchor, gamut 경계 및 단계별 색차를 포함한다. Anchor 보존, 명도 단조성, 단계 간 구분, gamut 처리 후 변화 및 실제 UI 대비를 확인한다. 동일 입력의 CSS/TS/JSON 결과 재현성도 검증한다. 구체적인 수식, 파라미터, 라이브러리 선택, 호환성 정책은 아직 확정하지 않았다.
