# Typography

Typography는 서체·크기·굵기·행간·자간을 정하는 시스템입니다. 컴포넌트는 크기를 숫자로 고르지 않고 **역할**로 고릅니다 — 페이지 제목인지, 본문인지, 짧은 이름인지. 역할마다 기본 잉크의 이름을 갖고, 그 이름이 가리키는 색은 Color가 정합니다.

[contract:foundations.typography.palette-only]: #
Typography도 세 단계입니다. 원본 수치인 **Typography Palette**, 그것을 조합한 **글자 역할**, 반복되는 컨트롤 글자를 묶은 **Control preset**입니다. 역할과 preset은 Palette의 변수를 조합할 뿐, 숫자를 새로 쓰지 않습니다. 공개 토큰 경로는 역할의 `tokens.typography.role`과 preset의 `tokens.typography.preset`입니다. Palette는 공개 트리에 없고 CSS 변수(`--pui-typography-palette-*`)로만 구워지며, 패키지 안쪽은 `tokens/typography.ts`에서, Playground의 Typography inspector는 `@paper-ui/inspect/typography`로 읽습니다. 이 값들을 화면에 적용하는 선언은 한 곳, `tokens/typography-recipes.ts`가 만듭니다([역할을 적용하는 단위](#역할을-적용하는-단위)).

## Typography Palette — 원본

[contract:foundations.typography.palette-table]: #

<!-- generated:typography-palette -->
<!-- 이 블록은 생성됩니다 — pnpm docs:sync -->
| 축 | 값 |
| --- | --- |
| `fontSize` | 12 · 13 · 14 · 15 · 16 · 20 · 24 · 32 · 48, 유동 단계 `hero` |
| `leading` | 16 · 20 · 24 · 28 · 32 · 40 · 56, 단위 없는 `hero` 1.12 |
| `weight` | `regular` 400 · `normal` 450 · `medium` 500 · `semibold` 600 · `bold` 700 |
| `tracking` | `mono` −0.04em · `tightest` −0.035em · `tighter` −0.03em · `tight` −0.02em · `normal` 0 · `wide` 0.01em |
| `family` | `sans` · `mono` |
| `decoration` | `underlineOffset` 0.2em |
| `monoSizeScale` | 0.95 |
| `codeScale` | `inline` 0.85 · `compact` 0.8 |
<!-- /generated:typography-palette -->

[contract:foundations.typography.palette-names]: #
크기와 행간은 실제 px 값을 이름으로 씁니다(`fontSize.14`). 서로 다른 단계 이름을 억지로 짝짓지 않기 위해서입니다. 450은 작은 sans 글자가 Retina에서 힘이 빠지지 않도록 둔 입력값용 보정입니다. 밑줄 offset은 글자의 장식이라 글자 크기(em)를 따릅니다. `codeScale`은 문장 속 코드가 둘러싼 글자에서 줄어드는 비율입니다.

[contract:foundations.typography.hero-fluid]: #
**고정 사다리의 선언된 예외는 `hero` 하나입니다.** `hero`의 크기는 뷰포트 폭을 따라 44px과 76px 사이에서 자라는 `clamp(2.75rem, 5.2vw, 4.75rem)`이고, 행간은 px이 아니라 단위 없는 비율 1.12입니다. 랜딩 첫 화면의 헤드라인처럼 화면 폭에 따라 크기가 달라져야 하는 한 자리만 이 예외를 씁니다. 다른 모든 크기와 행간은 px 고정값입니다.

[contract:foundations.typography.hero-inversion]: #
폭이 좁은 화면(폰이 그렇습니다)에서는 `hero`가 `headline`(48)보다 작게 그려질 수 있습니다. `hero`는 화면 폭의 5.2%로 자라다가 바닥인 44px 아래로는 줄지 않으므로, 폭이 더 좁아지면 44px에 머뭅니다. 이 뒤집힘은 숨기지 않고 적어 둡니다. 바닥을 올리면 Overview가 읽는 그려진 크기와 golden 값이 함께 바뀌기 때문에 지금의 바닥을 그대로 둡니다.

## 서체

[contract:foundations.typography.families]: #

| family | 서체 | 쓰는 곳 |
|---|---|---|
| `sans` | Pretendard Variable → 시스템 sans | 모든 글 |
| `mono` | ui-monospace · SF Mono · Menlo · Consolas → D2Coding | 코드, 토큰 이름, 식별자 |

Pretendard를 맨 앞에 둡니다. 라틴과 한글을 한 몸으로 그려, 섞인 문장도 굵기와 리듬이 갈라지지 않습니다. `-apple-system`을 앞에 두면 라틴만 San Francisco로, 한글은 Apple SD Gothic Neo로 갈라져 같은 굵기에서도 한글이 얇아 보입니다.

서체는 Typography 계약의 일부입니다. 굵기 사다리(400 · 450 · 500 · 600 · 700)는 Pretendard Variable이 있다고 전제하고 세워져 있고, 서체가 없으면 시스템 폰트가 가까운 굵기로 접습니다 — Windows(Segoe UI·맑은 고딕)는 450·500이 400으로, 600이 700으로, Android(Roboto)는 450이 500으로, 600이 700으로 접힙니다. macOS는 대부분의 단계를 그대로 유지합니다. 행간이 px 고정값이라 접혀도 기하는 바뀌지 않습니다. 불러올 두 스타일시트의 주소는 `FONT_STYLESHEETS`(`/tokens`)이고, 그대로 옮긴 스니펫은 [설치 › 폰트](../get-started/install.md#폰트)에 있습니다.

[contract:foundations.typography.mono-axis]: #
mono는 위계가 아니라 **family 축**입니다. `<Text family="mono">`로 어느 역할에도 얹고, 기술적인 자리에만 씁니다. 표의 숫자 열은 mono로 바꾸지 않고 sans에 `tabular-nums`만 줍니다. mono는 같은 px에서 sans보다 크게 읽혀 크기에 `monoSizeScale`(0.95)을 곱하고, 역할별 자간 대신 `tracking.mono`(−0.04em) 하나를 씁니다 — SF Mono와 D2Coding은 글자 폭이 넓어 UI에서 벌어져 보이기 때문입니다. 한글 mono를 쓰려면 앱이 D2Coding을 불러와야 합니다.

## 글자 역할

[contract:foundations.typography.role-table]: #

<!-- generated:typography-roles -->
<!-- 이 블록은 생성됩니다 — pnpm docs:sync -->
| 역할 | 크기 / 행간 | 굵기 | 강조 | 자간 | 기본 잉크 | 기본 태그 | 쓰는 곳 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `hero` | 44–76 유동 / 1.12 | 600 | 600 | tightest | primary | h1 | 랜딩 헤드라인 |
| `headline` | 48 / 56 | 600 | 600 | tightest | primary | h1 | 앱 화면의 큰 제목 |
| `display` | 32 / 40 | 600 | 600 | tighter | primary | h1 | 큰 제목 |
| `title` | 24 / 32 | 600 | 600 | tight | primary | h1 | 페이지 제목 |
| `heading` | 20 / 28 | 600 | 600 | normal | primary | h2 | 섹션 제목 |
| `subheading` | 16 / 24 | 600 | 600 | normal | primary | h3 | 작은 제목 |
| `lead` | 16 / 24 | 400 | 500 | normal | primary | p | 페이지 첫머리의 설명·문서 본문 |
| `body` | 14 / 20 | 400 | 500 | normal | primary | p | 본문 (기본값) |
| `caption` | 13 / 16 | 400 | 500 | normal | secondary | p | 보조 정보·메타 |
| `label` | 12 / 16 | 600 | 600 | wide | secondary | span | 필드 라벨·표 머리·짧은 이름 |
<!-- /generated:typography-roles -->

본문은 14px입니다. 복잡한 웹앱의 표준 밀도이기 때문입니다. 16px로 읽는 글은 `lead` 하나이고, 페이지 첫머리의 설명과 문서 본문처럼 일하는 화면이 아니라 읽는 글에 씁니다. 제목은 `hero`부터 `subheading`까지 굵기 600 하나에 크기로만 위계를 만듭니다 — 큰 제목이 400이면 바로 아래 `title`(24 · 600)보다 얇아 보여 위계가 뒤집혀 읽힙니다. `label`은 대문자나 mono가 아닌 sentence case semibold입니다. `hero`는 크기가 뷰포트를 따라 자라는 유일한 역할입니다([Palette](#typography-palette--원본)). `headline`은 같은 결의 고정 단계로, 랜딩이 아니라 앱 화면의 큰 제목에 씁니다.

`variant`와 태그는 따로 정합니다. `title`이 어떤 페이지에서는 `h1`, 대화상자 안에서는 `h2`가 될 수 있습니다. 잉크는 `ink`로 한 번 덮어쓸 수 있고, 색면 위에서는 `ink="inherit"`로 면의 글자색을 그대로 받습니다.

```tsx
<Text as="h1" variant="title">웹사이트 리뉴얼</Text>
<Text variant="caption">마지막 수정 · 오늘 오전 10:42</Text>
<Text variant="body" family="mono">WEB-24</Text>
```

날짜, 담당, 소속 프로젝트처럼 곁에 붙는 정보는 `body`의 잉크만 낮추지 않고 `caption`으로 적고, 섹션 머리와 표 머리는 대문자가 아니라 `label`로 적습니다. Demo가 이렇게 그립니다.

[contract:foundations.typography.role-computed]: #
브라우저가 계산한 값은 원본이 풀린 값과 같습니다. 모든 `Text` variant와 모든 control preset의 계산된 글자 크기 · 굵기 · 행간 · 자간이 원본(`TYPOGRAPHY_SOURCE`)에서 풀린 값과 일치하고, mono는 크기가 variant의 `monoSizeScale`배이며 자간은 `tracking.mono`로 바뀝니다. 고정 행간이 아닌 hero의 단위 없는 행간은 자기 글자 크기에 곱해집니다.

## 역할을 적용하는 단위

역할을 화면에 적용하는 길은 둘이고, 둘 다 같은 선언 하나에서 나옵니다. 컴포넌트는 `Text`를 쓰고, 앱의 stylesheet는 `/tokens`의 규칙 함수로 같은 선언을 가져옵니다.

[contract:foundations.typography.code-rule]: #

| 규칙 | 만드는 선언 | 쓰는 곳 |
|---|---|---|
| `typographyRule(variant, { family })` | 역할의 서체 · 크기 · 굵기 · 행간 · 자간 · 줄바꿈 | `Text`, body 요소, 제목처럼 역할을 따르는 stylesheet |
| `monoRule()` | 어느 역할 안에서든 문장 속 mono 조각 — 크기는 둘러싼 글자의 `monoSizeScale`배 | 역할 안의 식별자 |
| `codeRule('inline' \| 'compact' \| 'block')` | 코드. `inline`은 문단 속, `compact`는 표 칸 속 크기이고 둘 다 자간과 줄바꿈을 정하지 않아 둘러싼 글자를 따릅니다. `block`은 mono로 끊습니다. 값은 위의 생성 표에 있습니다 | 문서의 인라인 코드, 표 칸, 코드 블록 |
| `presetRule(preset, size)` | 컨트롤 preset. Button · Field · Textarea는 크기를 받고, Badge는 크기를 받지 않음 | 컨트롤을 직접 그리는 stylesheet |
| `emphasisRule(emphasis)` | 굵기 하나. `regular` · `medium` · `semibold` · `bold`는 Palette의 이름이라 `regular`는 언제나 400입니다 | 문장 속 강조, 역할 밖의 가벼운 글자 |

[contract:foundations.typography.body-role]: #
body 요소는 body 역할 전체를 받습니다. 크기와 행간뿐 아니라 굵기 400과 줄바꿈까지 포함하므로, Text 밖의 글자(링크, 목록)도 `<Text variant="body">`와 같은 글자로 그려집니다.

[contract:foundations.typography.prose-text]: #
문서 본문만 그보다 한 단 큽니다. 문서는 일하는 화면이 아니라 읽는 자리라, 사이트의 문서 본문은 `subheading`의 크기와 행간에 regular 굵기를 쓰고 제목도 h2는 `title`, h3는 `heading`으로 한 단씩 올립니다.

앱은 Palette를 직접 읽지 않습니다. stylesheet의 굵기는 `emphasisRule`로, 나머지는 위 규칙으로 고릅니다. 컴포넌트는 굵기 이름을 고르지 않습니다. `Text` · `Button`의 `strong`이 역할이 정한 값을 켜고 끕니다.

### 줄바꿈

줄바꿈은 서체가 정하고, 역할은 서체를 따라 갑니다.

[contract:foundations.typography.line-breaking]: #

| family | `word-break` | `overflow-wrap` | 뜻 |
|---|---|---|---|
| `sans` | `keep-all` | `break-word` | 한글은 어절 사이에서만 끊고, 한 어절이 줄보다 길 때만 그 안에서 끊습니다. |
| `mono` | `normal` | `anywhere` | 식별자와 경로는 어디서든 끊습니다. |

[contract:foundations.typography.code-breaking]: #
문장 속 코드 조각(`codeRule`의 `inline` · `compact`)은 서체 규칙이 아니라 둘러싼 글자의 줄바꿈을 따릅니다. 표 칸 안의 식별자가 어디서든 끊겨 칸의 최소 폭을 줄이면 표가 식별자를 가로로 자르며 좁아지기 때문에, 칸이 좁으면 표가 자기 wrapper 안에서 스크롤합니다.

[contract:foundations.typography.single-line]: #
한 줄에 서야 하는 라벨은 preset이 정합니다. Button과 Badge의 preset은 `white-space: nowrap`을 함께 담고, 입력은 값이 줄을 정하므로 담지 않습니다.

## Control preset

[contract:foundations.typography.control-preset]: #
조작 문구는 읽기 위계가 아니라 **컨트롤 크기**를 따릅니다. 같은 size의 Button·Field·Select가 같은 줄에 서면 글자 높이도 맞아야 하기 때문입니다. 그래서 같은 size의 버튼 글자와 입력값은 크기와 줄이 같고 굵기만 다릅니다. 버튼 글자는 상자를 정하는 라벨이라 medium이고, 입력값은 읽는 값이라 normal입니다. preset은 완성 class 하나로 제공되고, package의 Atom이 안에서 그 class를 고릅니다. 컨트롤을 직접 그리는 stylesheet는 `/tokens`의 `presetRule(preset, size)`로 같은 선언을 가져옵니다.

[contract:foundations.typography.preset-table]: #

<!-- generated:typography-presets -->
<!-- 이 블록은 생성됩니다 — pnpm docs:sync -->
| preset | xs | sm | md | lg | xl | 쓰는 Atom |
| --- | --- | --- | --- | --- | --- | --- |
| `button` | 13 / 16 · 500 | 14 / 16 · 500 | 14 / 16 · 500 | 15 / 16 · 500 | 16 / 16 · 500 | Button · IconButton |
| `field` | 13 / 16 · 450 · 입력 줄상자 20 | 14 / 16 · 450 · 입력 줄상자 20 | 14 / 16 · 450 · 입력 줄상자 20 | 15 / 16 · 450 · 입력 줄상자 20 | 16 / 16 · 450 · 입력 줄상자 20 | Field · Select |
| `textarea` | 13 / 20 · 450 | 14 / 20 · 450 | 14 / 20 · 450 | 15 / 20 · 450 | 16 / 20 · 450 | Textarea |
| `badge` | 12 / 16 · 500 (크기 무관) |  |  |  |  | Badge |
<!-- /generated:typography-presets -->

[contract:foundations.typography.control-line]: #
컨트롤 글자 줄(행간 16)은 Shape이 컨트롤의 안쪽 여백을 계산하는 입력이기도 합니다 — 입력칸 inset은 (컨트롤 높이 − 16) / 2입니다. Badge 글자는 배지가 작아져도 12px에서 내려가지 않습니다. 밀도(높이)와 가독성(글자 크기)은 다른 축이기 때문입니다.

[contract:foundations.typography.input-line]: #
Field의 입력값은 글자 줄(16)이 아니라 preset의 `inputLeading`(20) 줄상자에 앉습니다. 16px 줄상자에서는 브라우저 caret와 한글 fallback glyph가 눌려 위아래가 잘릴 수 있기 때문입니다. Select는 같은 field preset이어도 값을 그리는 줄상자를 따로 두지 않아 글자 줄 16을 그대로 씁니다.

[contract:foundations.typography.font-size-escape]: #
`fontSize` prop은 글자 크기만 다른 역할로 바꾸는 탈출구입니다. 컨트롤 상자가 담을 수 있는 `label` · `caption` · `body`만 받고(`CONTROL_FONT_SIZES`), 그보다 큰 역할은 타입이 막습니다. 크기를 바꿔도 행간은 preset에 남으므로 geometry는 고른 size의 preset을 기준으로 유지됩니다.

## 앱에서

앱이 글자를 고르는 길은 역할입니다. 컴포넌트에서는 `Text`의 `variant` · `ink` · `family` · `strong` · `numeric`으로, stylesheet에서는 `typographyRule(variant, { family })`와 `codeRule` · `presetRule` · `emphasisRule`로 고르고, 값을 직접 읽어야 하는 자리는 `tokens.typography.role.<variant>`(`size` · `weight` · `strong` · `leading` · `tracking`)와 `tokens.typography.preset.<preset>`입니다. `fontSize` · `fontWeight` · `lineHeight` · `letterSpacing`에 숫자나 단위 값을 적지 않습니다. 굵기 하나만 바꾸는 강조는 `emphasisRule`, 코드는 `codeRule`, 링크의 밑줄 offset은 `linkStyle`입니다. eslint `paper/source-numbers`의 앱 범위가 값을 막고, Palette는 공개 트리에 없어 앱이 읽을 경로가 없습니다. Palette를 보여 주는 Typography inspector만 `@paper-ui/inspect/typography`로 읽습니다. 컨트롤 글자 크기를 한 단계 바꾸는 탈출구는 컨트롤의 `fontSize` prop입니다.

Playground [Typography](/playground/foundations/typography)에서 Palette·역할·preset을 실제 글자로 볼 수 있습니다.
