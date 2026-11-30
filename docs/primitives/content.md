# Content

Content Primitive는 화면에 읽히는 것 — 글자와 아이콘 — 을 그립니다. 둘 다 크기를 숫자로 받지 않고 Typography의 역할 이름으로 받습니다.

[contract:primitives.content.axes]: #

| 컴포넌트 | 공개 축 | 기본값 |
| --- | --- | --- |
| Text | `as` · variant · ink · family=sans/mono · strong · numeric · truncate | variant=body, family=sans. 기본 태그는 hero·headline·display·title=h1, heading=h2, subheading=h3, lead·body·caption=p, label=span |
| Icon | size=label/caption/body/subheading · ink · SVG children · className · aria-label · aria-labelledby | size=body(컨트롤 안에서는 그 컨트롤의 `control.icon`). artboard는 Shape의 icon 사다리, viewBox 24, 기본 currentColor |

## Text

[contract:primitives.text.default-tag]: #
`variant`가 크기·굵기·행간·자간·기본 잉크를 한 번에 정하고, 태그는 `as`가 따로 정합니다. `as`를 주지 않으면 위 표의 기본 태그로 그립니다. 시각 위계와 의미 태그가 직교하므로, 같은 `title`이 페이지에서는 `h1`, 대화상자 안에서는 `h2`가 될 수 있습니다. 역할별 값은 [Typography](../foundations/typography.md)에 있습니다.

[contract:primitives.text.ink-beats-variant]: #
크기를 따로 고르는 prop은 없습니다. `ink`는 variant 기본값 위로 한 번 덮을 수 있습니다.

[contract:primitives.text.ink-table]: #

| ink | 뜻 |
| --- | --- |
| primary · secondary · tertiary | Color `ink.*`와 같은 이름 |
| info · success · warning · error | 그 상태색의 `ink` |
| inherit | 내 색을 정하지 않고 부모 면의 글자색을 받음 — 색면 위의 글자 |

[contract:primitives.text.ink-vocabulary]: #
세 줄의 이름은 `/tokens`의 `INKS`와 같고, Icon의 `ink`도 같은 어휘입니다.

[contract:primitives.text.family-mono]: #
`family="mono"`는 어느 variant에도 얹어 등폭 서체로 바꿉니다. 코드·토큰·식별자에만 쓰고, 숫자 열은 mono 대신 `numeric`으로 자리만 맞춥니다.

[contract:primitives.text.numeric]: #
`numeric`은 숫자 글리프만 등폭(`tabular-nums`)으로 그립니다. 서체와 정렬은 그대로 두므로 표의 숫자 열이나 버전처럼 자리를 맞추는 곳에 씁니다.

[contract:primitives.text.strong]: #
`strong`은 강조 한 비트입니다. 생략하면 역할의 굵기이고, `true`는 역할이 정한 강조 굵기([역할 표](../foundations/typography.md)의 "강조"), `false`는 regular입니다. 크기 · 행간 · 자간은 역할의 값 그대로입니다. 굵기 이름을 고르는 prop은 없어서 같은 역할의 글자가 화면마다 여러 굵기로 갈리지 않습니다. 표의 행 제목은 `<Text strong>`, 12px 보조 글자는 `<Text variant="label" strong={false}>`입니다.

[contract:primitives.text.truncate]: #
`truncate`는 줄을 바꾸는 대신 한 줄로 자르고, 넘치는 글자는 말줄임표로 그립니다. 이때 요소는 block이 되므로 글 사이에 끼운 인라인 Text에 주면 더는 인라인이 아닙니다. 칸이 줄어들 수 있도록 최소 폭을 풀어 주므로 Inline · Grid의 칸 안에서도 잘립니다. 보조 기술은 잘리지 않은 글자를 읽습니다.

줄바꿈은 서체가 정합니다. sans(기본)는 한글을 어절 사이에서만 끊고(`keep-all`), mono는 어디서든 끊습니다(`anywhere`). 정책과 이유는 [Typography › 줄바꿈](../foundations/typography.md#줄바꿈)에 있습니다.

```tsx
<Text as="h1" variant="title">웹사이트 리뉴얼</Text>
<Text variant="caption">마지막 수정 · 오늘 오전 10:42</Text>
<Text variant="body" family="mono" ink="secondary">WEB-24</Text>
<Text variant="caption" ink="secondary" numeric>v0.1.0</Text>
```

## Icon

[contract:primitives.icon.artboard]: #
Icon은 24 단위 viewBox 위에 선으로 그리는 아이콘입니다. 모양은 `glyph`로 글리프 표에서 고르거나 path를 children으로 넣고, 크기와 선 굵기는 Paper UI가 정합니다. 크기 이름은 Text 역할 이름의 부분집합이고 타입으로 묶여 있습니다(`IconSize`는 `TextVariant`의 일부). `label` 글자 옆이면 `size="label"`(14), 본문 옆이면 `body`(18). 선 굵기는 Shape의 `stroke.icon`(1.75)입니다.

[contract:primitives.icon.glyph]: #
`glyph`는 글리프 표 `GLYPH_PATHS`(`/tokens`)의 모양 하나를 그립니다. 고를 수 있는 이름은 `GLYPHS`이고, 크기 · 잉크 · 이름은 children으로 그릴 때와 같습니다. `glyph`와 children을 함께 주면 Icon은 글리프만 그리고 개발 오류를 냅니다. 표에 없는 모양, 예를 들어 한 앱에만 있는 그림은 지금처럼 children으로 그립니다.

[contract:primitives.icon.glyph-grid]: #
글리프 하나는 path 하나입니다. 글리프는 채우기와 선 굵기를 스스로 갖지 않으므로 선은 언제나 Icon이 정하고, 모든 점은 24 격자의 2~22 안에 섭니다. 이름은 `chevron-down`, `external-link`처럼 소문자 kebab-case입니다.

[contract:primitives.icon.glyph-table]: #
패키지 부품이 그리는 아이콘은 모두 이 표에서 옵니다. 표 밖에는 path 데이터도 SVG 도형 요소도 없습니다. 표에 오르는 글리프는 부품이 쓰는 것과, 여러 앱이 같은 모양을 따로 그리던 것입니다. 표 전체는 Playground의 Icon 항목에서 볼 수 있습니다.

[contract:primitives.icon.size-precedence]: #
`size`를 주지 않으면 컨트롤 안에서는 그 컨트롤의 `control.icon`(Shape)을, 그 밖에서는 body를 씁니다. 컨트롤이 정한 크기는 CSS 변수로 내려와 안쪽 Icon이 읽고, 명시한 `size`가 언제나 그것을 이깁니다.

[contract:primitives.icon.ink]: #
`ink`를 주지 않으면 부모의 글자색(currentColor)을 따릅니다.

[contract:primitives.icon.label]: #
`aria-label`이나 `aria-labelledby`가 있으면 `role="img"`인 이름 있는 이미지가 되고, 둘 다 없으면 장식으로 보조 기술에서 숨겨집니다.

아래는 글리프로 그린 Icon과 children으로 그린 Icon입니다.

```tsx
<Icon glyph="plus" />
<Icon glyph="info" size="label" ink="secondary" />
<Icon aria-label="경고" glyph="warning" ink="warning" />
<Icon><path d="M4 4h16v16H4z" /></Icon>
```
