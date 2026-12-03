# Overview

Foundations는 화면에 쓰이는 모든 값을 정합니다. 색·글자·형태·배치·시간이 각자 하나의 시스템을 이루고, 둘 이상에 걸친 것은 그 위의 조합이 맡습니다. Primitive, Atom, Molecule, Component는 이 값을 고르기만 합니다. 컴포넌트 안에 숫자나 색을 직접 쓰는 일은 없습니다.

## 1차와 2차

Foundation은 Primitive처럼 두 차수로 나뉩니다. **1차**는 다섯 시스템이고, 각자 원본과 자기 역할만 갖습니다. **2차**는 둘 이상의 시스템을 묶는 자리입니다. 선 하나는 Shape의 두께와 Color의 색이 있어야 그려지고, 컨트롤 크기는 Shape의 높이와 Typography의 글자 줄이 있어야 정해지므로 어느 한 시스템에 속하지 않습니다.

```text
1차          Color · Typography · Shape · Layout · Motion
              ↓
2차          Line · Control · Elevation · Motion 변위 · State
              ↓
Primitives → Atoms
```

[contract:foundations.orders.first]: #
1차 시스템은 다른 시스템의 값을 읽지 않습니다. 예외는 하나입니다. 길이 scale이 Shape에 있고 Layout의 간격이 같은 scale에서 고르므로 Layout은 Shape을 읽습니다. 모드 이름(`color-modes`)과 컨트롤 크기 이름(`control-sizes`)은 값이 아니라 이름이라 어느 시스템이든 읽고, 타입만 가져오는 import는 값을 묶지 않으므로 세지 않습니다.

[contract:foundations.orders.second]: #
2차 파일은 1차를 읽고 서로 기대지 않으며, 1차는 2차를 읽지 않습니다. 예외는 하나입니다. 눌림이 내려앉는 거리는 Motion 역할이 말하므로 State가 Motion 변위를 읽습니다.

[contract:foundations.systems.sources]: #

| 1차 시스템 | 정하는 것 | 원본 |
|---|---|---|
| [Color](color.md) | 면·잉크·경계·의미색·상태 tint | `tokens/palette.ts` |
| [Typography](typography.md) | 서체·크기·굵기·행간·자간, 글자 역할 | `tokens/typography.ts` |
| [Shape](shape.md) | 요소 하나의 곡률·선·포커스 링·크기·안쪽 여백 | `tokens/shape.ts` |
| [Layout](layout.md) | 형제 간격·페이지 틀·breakpoint·쌓임 순서·그림자 모양 | `tokens/layout.ts` |
| [Motion](motion.md) | 전이 시간·곡선·상황별 움직임 | `tokens/motion.ts` |

Shape와 Layout의 경계는 하나의 질문으로 가립니다. **빈 캔버스에 그 요소 하나만 놓아도 남는가.** 버튼의 곡률·높이·안쪽 여백은 버튼 하나만 있어도 보이므로 Shape이고, 형제 사이 간격이나 쌓임 순서는 두 번째 요소나 화면이 있어야 생기므로 Layout입니다.

| 2차 | 묶는 것 | 파일 |
|---|---|---|
| [Line](#line) | Color 경계 + Shape 두께 + 실선 · 점선 | `tokens/line-recipes.ts` |
| [Control](#control) | Shape 컨트롤 + Typography 글자 줄 | `tokens/control-recipes.ts` |
| Elevation | Layout 층과 그림자 모양 + Color 그림자 색 | `tokens/elevation-recipes.ts` |
| Motion 변위 | Motion 시간 + Shape · Layout의 길이 | `tokens/motion-recipes.ts` |
| State | Color 상태 + Motion + Shape, 포커스 링 | `tokens/state-recipes.ts` |

### Line

[contract:foundations.line.assembly]: #
선 하나는 여기서 조립합니다. 공개된 것은 `lineRule`이고, 색까지 더한 완성형을 돌려줍니다. 두께와 모양만 돌려주는 안쪽 절반 `lineFrame`은 패키지 코드가 쓰고 공개 이름이 아닙니다. `side`(top · bottom · start · end, 없으면 둘레 전체)와 `style`(solid · dashed), `weight`(border · emphasis), `level`(base · strong · hover)을 고르고, 논리 속성이라 RTL에서 저절로 뒤집힙니다. 색은 늘리지 않습니다. 지면의 선은 `border.base` 하나이고 level은 Color에 이미 있는 이름입니다.

```ts
import { style } from "@vanilla-extract/css";
import { lineRule } from "@studio-baeks/paper-ui/tokens";

export const topbar = style({ ...lineRule({ side: "bottom" }) });
```

### Control

[contract:foundations.control.formulas]: #
크기 하나가 Shape와 Typography에 걸쳐 무엇을 뜻하는지 여기서 정합니다. 안쪽 여백은 컨트롤 높이에서 글자 줄을 뺀 식이고, Textarea의 위아래 여백과 Select의 값이 멈추는 자리도 같습니다. 숫자는 각 시스템의 원본에 있고 여기에는 식만 있습니다. 풀린 값은 `tokens/__golden__/control-resolved.json`이 지키고, 찾는 경로는 다른 컨트롤 역할과 같은 `tokens.shape.control.inset`입니다. 이 값을 쓰는 Primitive는 [Control](../primitives/control.md)입니다.

## 원본 → 역할 → 조합

1차 시스템은 같은 세 단계로 짜여 있고, 다른 점은 아래 표에 있습니다. 숫자와 색은 원본에 한 번만 적고, 컴포넌트와 앱은 역할을 고르며, 역할을 묶어 컴포넌트 하나가 쓰는 완성형을 만듭니다.

| 시스템 | 원본 | 역할 | 조합 |
|---|---|---|---|
| Color | OKLCH Palette → HEX Palette Token | `bg` · `ink` · `border` · `accent` · `interaction` … | accent × variant profile |
| Typography | Typography Palette | `hero` ~ `label` 글자 역할 | Control preset · 코드 · 강조 규칙 |
| Shape | `SHAPE_SOURCE` | `inset` · `radius` · `control` · `selection` … | Shape recipe |
| Layout | `LAYOUT_SOURCE` | `gap` · `gutter` · `container` · `breakpoint` · `section` | elevation class · Surface `elevation` |
| Motion | duration · easing · loop | `press` · `hover` · `state` · `enter` · `exit` · `reveal` · `theme` | `transition()` · `presence` · `loop` |

[contract:foundations.pages.derived-rows]: #
Playground의 [Foundations](/playground/foundations/color) 페이지가 이 순서 그대로 각 시스템을 보여줍니다. 위에서부터 원본, 역할, 조합 순서입니다. Color만은 예전 형태(Palette 행렬과 역할별 값 카드)를 유지하고, 맨 아래에 accent × variant 표가 붙어 조합 단을 맡습니다. 모든 페이지의 행은 원본에서 파생하므로, 역할이나 단계를 더하면 페이지가 따라옵니다.

## 이름 계약

원본에서 화면까지 이름은 같은 자리에서 나오도록 짜여 있습니다. 사람이 적는 값은 `SOURCE`, 그 값을 CSS 값으로 바꾼 트리는 `VALUES`, 앱이 고르는 변수 참조 객체는 `tokens.<system>`, 역할을 묶은 완성형은 `<system>-recipes.ts`에 둡니다. 시스템마다 세 단계가 놓인 파일은 아래 표와 같습니다. 조합이 아직 `<system>-recipes.ts`로 나뉘지 않은 시스템은 지금 그 조합이 있는 파일을 적었습니다.

```text
SOURCE  →  VALUES  →  역할 (tokens.<system>)  →  조합 (<system>-recipes.ts)
dp·em·색    CSS 값       var() 참조                  숫자 없는 완성형
```

[contract:foundations.naming.one-tree]: #
`VALUES`의 prefix는 인자로 줍니다. `buildVarTree(TYPOGRAPHY_VALUES, ["typography"])`는 `--pui-typography-palette-*` 이름을 만들고, 같은 트리를 `walkValues()`로 걸어 `:root` 변수를 굽습니다. 그래서 같은 트리 한 벌에서 CSS 이름과 TS 경로가 나옵니다.

| 시스템 | 파일 |
|---|---|
| Color | `tokens/palette.ts` · `tokens/colors.ts` · `tokens/color-modes.ts` · `tokens/color-recipes.ts` |
| Typography | `tokens/typography.ts` · `tokens/typography-recipes.ts` · `styles/typography.css.ts` |
| Shape | `tokens/shape.ts` · `tokens/shape-recipes.ts` |
| Layout | `tokens/layout.ts` · `tokens/elevation-recipes.ts` · `styles/elevation.css.ts` |
| Motion | `tokens/motion.ts` · `tokens/motion-recipes.ts` · `styles/motion.css.ts` |
| Line | `tokens/line-recipes.ts` |
| Control | `tokens/control-sizes.ts` · `tokens/control-recipes.ts` · `primitives/control/Control.css.ts` |
| State recipes | `tokens/state.ts` · `tokens/state-recipes.ts` · `styles/states.css.ts` |

[contract:foundations.systems.differences]: #
시스템마다 일부러 다르게 짠 자리가 있습니다. 모양을 억지로 맞추면 쓰임이 틀어지므로, 다른 점과 까닭을 한 표에 모아 둡니다.

| 시스템 | 다른 점 | 까닭 |
|---|---|---|
| Color | 역할을 light·dark 두 벌로 굽습니다. | 테마가 바뀌면 같은 이름의 변수 값만 바뀌어, 소비처가 테마를 분기하지 않습니다. |
| Color | 원본이 `tokens/palette.ts`의 `OKLCH_PALETTE`이고, `COLOR_VALUES`는 원본이 아니라 역할입니다. | 색의 원본은 좌표 하나이고, 역할은 모드마다 그 좌표를 고르는 선택표(`COLOR_SELECTION`)에서 나옵니다. |
| Motion | `VALUES`가 없고, 원본(`DURATION` · `EASING` · `LOOP`)이 곧 CSS 문자열입니다. 변수를 굽지 않습니다. | duration·easing은 한 변수로 줄여 쓰기 어려워, stylesheet가 빌드 때 transition 문자열로 조립합니다. 변위는 길이라서 Shape·Layout 변수를 가리킵니다. |
| 조합 | 공개 범위가 시스템마다 다릅니다. Typography의 규칙, Motion의 `transition`, 상태 조각은 `/tokens`로 공개하고, Shape recipe와 Color profile은 패키지 안에 둡니다. | 앱 stylesheet가 쓸 일이 있는 것만 공개합니다. Shape recipe는 Atom의 형태이고 Color profile은 Paint 층의 것이어서, 앱이 읽으면 그 경계가 샙니다. |
| Layout | `LAYOUT_VALUES`는 `container`와 `elevation`의 쌓임 순서만 굽습니다. | gap과 gutter는 Shape의 space를 가리키는 별칭이고, breakpoint는 미디어 쿼리가 변수를 읽지 못해 값으로 둡니다. 그림자 기하는 모드별로 따로 굽습니다(`LAYOUT_MODE_VALUES`). |
| Typography | 역할과 preset만 공개하고, 강조는 규칙으로 공개합니다. | `tokens.typography`는 `role`과 `preset`이고 Palette는 그 원본이라 공개 트리에 없습니다. CSS 변수 `--pui-typography-palette-*`는 그대로 구워지므로 `sourceVars`로 덮어쓸 수 있습니다. 글자 안의 강조는 `emphasisRule()`이 Palette의 굵기 이름(`regular` · `medium` · `semibold` · `bold`)으로 고르고, 링크의 밑줄 offset은 `linkStyle`이 담습니다. |
| Motion | 역할만 공개합니다. | duration·easing·loop는 Motion의 원본이라 `tokens.motion`에 없습니다. 컴포넌트는 역할을 고르고 `transition(role, …속성)`으로 조립해, 속성마다 자기 duration을 따로 고르지 않습니다. |

[contract:foundations.class-maps.one-way]: #
class의 실체는 `styles/`에 있고 `resolvers/`는 그 typed map을 고를 뿐이라, `styles/`는 `resolvers/`를 import하지 않습니다.

## 토큰 층과 그 문

원본(`SOURCE`)과 `VALUES` 트리, 이름을 짓는 도우미는 `tokens/` 안에만 있습니다. 패키지의 나머지가 읽는 문은 배럴 `tokens/index.ts` 하나이고, 거기서 나오는 것은 역할(`tokens`), 어휘, 조합(recipe · 규칙 함수 · 상태 조각)뿐입니다.

[contract:foundations.barrel.roles-only]: #
배럴의 모든 export는 어휘 짝, 조합 함수, 이름(attribute · selector · 시스템 색), 조합 객체, 문서화된 값 역할 가운데 하나로 `tokens/barrel.test.ts`에 올라 있고, 역할 트리의 leaf는 변수 참조거나 변수 위의 식입니다. 값이 역할 자체인 자리는 분기점(`tokens.layout.breakpoint`), 유동 구간(`tokens.layout.section`), Motion의 시간과 곡선(`tokens.motion`과 `MOTION` · `MOTION_LOOPS` · `MOTION_REDUCED`)뿐이고 테스트가 그 이유를 적어 둡니다. 원본이나 `VALUES`, 도우미를 배럴에 올리면 테스트가 막습니다.

원본을 그대로 보여 줘야 하는 곳은 Playground의 Foundations inspector뿐입니다. 시스템마다 읽기 전용 재수출(`tokens/inspect/<시스템>.ts`)이 있고, 앱의 Vite와 tsconfig가 별칭 하나(`@paper-ui/inspect/<시스템>`)로 풉니다. 패키지는 이 폴더를 import하지 않고 배포본에도 담기지 않습니다. 값을 덮어쓰는 길은 반대편에 하나 있습니다 — [`sourceVars()`](shape.md#원본-덮어쓰기).

## 값이 화면까지 가는 길

`tokens` 객체의 leaf는 값이 아니라 CSS 변수 참조입니다. `tokens.color.bg.raised`는 흰색 값이 아니라 `"var(--pui-color-bg-raised)"`이고, 실제 값은 `tokens/variables.css.ts`가 `:root`와 테마 스코프에 한 번 굽습니다. 테마가 바뀌면 변수 값만 바뀌므로 소비처는 테마를 분기하지 않습니다.

```text
원본 values tree
   │  walkValues() / buildVarTree() — 같은 tree, 같은 이름 규칙
   ├──► tokens/variables.css.ts   :root { --pui-color-ink-primary: … }
   └──► tokens 객체            tokens.color.ink.primary = "var(--pui-color-ink-primary)"
```

[contract:foundations.emission.source-only]: #
스타일시트가 내는 변수는 원본뿐입니다. Shape · Layout · Typography 원본 tree를 걸은 경로가 모드와 무관한 변수의 이름과 하나도 남김없이 같고, light와 dark가 같은 변수를 갖고, `tokens`가 가리키는 모든 `var()`가 실제로 방출되며, 역할의 경로는 변수 이름이 되지 않습니다.

두 산출물이 같은 tree를 같은 헬퍼로 걷기 때문에 변수 이름과 TS 경로가 어긋날 수 없습니다. 축 목록을 손으로 나열하지 않고 tree를 통째로 걷는 것도 같은 이유입니다 — 나열하면 축이 늘 때 조용히 빠지고, 빠진 변수는 에러 없이 초기값으로 떨어집니다.

[contract:foundations.emission.root-values]: #
브라우저가 계산한 변수도 방출하는 변수와 같습니다. `:root`가 가진 원본과 투명도와 지금 모드의 색 역할이 `themeVariables()`가 선언한 값과 일치하고, `data-pui-theme`을 가진 스코프는 그 모드의 고유 역할을 자기 요소에, 지면 역할을 자식에 갖습니다.

시스템마다 굽는 범위는 다릅니다.

[contract:foundations.emission.per-system]: #
- **Color**는 의미 역할 전체를 light·dark 두 벌로 굽습니다. `<html>`에 속성이 없으면 OS 설정이 모드를 정하고, 테마 스코프(`[data-pui-theme]`)는 자기 요소에 그 모드의 고유 역할을 겁니다. 포커스 링 색과 그림자 색처럼 지면에 그려지는 역할은 스코프의 자식부터 바뀝니다. opacity는 테마와 무관한 값으로 한 번만 굽습니다.
- **Typography**는 Palette를 굽고, 글자 역할과 control preset은 Palette 변수를 조합한 class입니다.
- **Shape·Layout**은 원본만 굽습니다. 역할은 원본 변수의 별칭이거나 쓰이는 요소에서 계산되는 `calc()` 식이라, 하위 트리에서 원본 하나를 덮으면 그 위의 역할이 그 자리에서 모두 다시 계산됩니다. 그림자의 기하는 모드마다 달라 모드별 원본 변수로 굽고, 그림자 값은 쓰이는 요소에서 기하 변수와 그림자 색을 이어 붙여 조립합니다. Portal로 옮겨진 층(Floating의 panel과 backdrop)에는 열린 자리가 덮어쓴 원본이 root에 얹혀 따라갑니다. 실행 중에 숫자가 필요한 배치 값은 gap 단계 이름으로 받아 쓰이는 자리에서 잽니다.
- **Motion**은 변수로 굽지 않습니다. duration·easing은 한 변수로 줄여 쓰기 어려워, stylesheet가 빌드 때 `transition()`으로 transition 문자열을 조립하고, 변위는 Shape·Layout 변수를 가리킵니다. 등장·퇴장과 반복은 `presence`·`loop` class로 겁니다.

## 상태 recipe

hover · 눌림 · 선택 · 비활성 · 키보드 포커스가 어떻게 보이는지는 시스템이 아니라 조합입니다. Color가 면과 선의 색을, Shape가 링의 모양을, Motion이 전이 시간을 정하고, 상태 recipe(`tokens/state-recipes.ts`)가 그 값을 상태 attribute에 묶어 style 조각으로 내놓습니다. 상태의 이름(`data-active` · `data-selected` …)은 `tokens/state.ts` 한 곳에서만 적고, recipe의 selector는 모두 거기서 만들어집니다.

[contract:foundations.state.fragments]: #

| 조각 | 하는 일 |
|---|---|
| `focusRing` | 키보드 포커스 링 — `focus.width` · `focus.offset`과 `interaction.focus` |
| `stateStyle.focusVisible` | 링 주인이 native outline을 끄고 `data-focus-visible`에서 링을 그림 |
| `stateStyle.disabled` · `disabledCursor` | 비활성 — `opacity.disabled`와 not-allowed 커서 |
| `stateStyle.press` | 눌림 1px |
| `stateStyle.tinted` · `item` | 면 위 tint — hover · 눌림 · 선택 |
| `stateStyle.field` | 입력 상자의 status별 경계와 hover 경계 |
| `stateStyle.dropTarget` | drop 대상의 경계 |
| `stateStyle.hoverUnderline` | 가리킬 때만 뜨는 밑줄 — `underline="hover"`인 Link |
| `linkStyle` | Link Atom을 그릴 수 없는 자리의 링크 — stylesheet가 닿는 `a` |

[contract:foundations.state.recipes]: #
조각은 plain 객체이고 `/tokens`로 나갑니다. 어떤 조각도 transition을 정하지 않아, 요소가 쓰는 속성에 맞춰 `transition()`으로 직접 묶습니다. 색을 칠하는 조각(`tinted` · `item` · `field` · `dropTarget`)은 paint 층과 패키지 밖의 앱이 spread하고, forced-colors에서 칠하는 색은 시스템 색(`SYSTEM_COLORS`)뿐입니다. 우선순위는 비활성 > 눌림 > 선택 > hover입니다. hover는 포인터가 올라갈 수 있는 환경(`@media (hover: hover)`)에서 막히지 않은 대상에만 뜨고, 가장 약한 상태라 selector에 특정도를 더하지 않습니다.

[contract:foundations.state.tint-property]: #
tint는 `--pui-state-tint` 하나입니다. `styles/states.css.ts`가 `<color>`, 상속 없음, 초기값 투명으로 등록해 전이할 수 있고, 규칙은 이 변수만 바꾸므로 면 색은 건드리지 않습니다. `@property`를 쓰지 못하는 브라우저에서는 tint는 뜨되 번지지 않습니다. 키보드 링의 baseline(`:where(:focus-visible)`)도 같은 파일에 있고, 그 규칙은 [Shape](shape.md#stroke--focus)가 정합니다.

[contract:foundations.state.source-scan]: #
상태가 적히는 곳은 정해져 있고, 패키지 소스 전체를 훑는 테스트(`styles/states.test.ts`)가 지킵니다. `:hover` · `:active` · `:focus-visible` selector는 상태 recipe(`tokens/state-recipes.ts`), 링 baseline(`styles/states.css.ts`), paint 층(`primitives/paint/`와 accent × variant 지도 `styles/color.css.ts`)에만 있고, 상태 · 값 · 표지 속성(`data-*`)의 철자는 `tokens/state.ts`에만 있습니다. 나머지는 recipe와 selector helper를 부르므로, 컴포넌트가 다는 이름과 stylesheet가 읽는 이름이 어긋날 수 없습니다.

## 공개 어휘

prop이 받는 닫힌 값의 집합을 **축**이라 부릅니다. 축마다 상수 하나와 타입 하나가 짝으로 공개되고, 앱은 목록을 손으로 다시 적지 않고 이 짝을 씁니다. 모든 짝은 `@studio-baeks/paper-ui/tokens`에서 나오며, 각 짝은 자기 시스템 파일에 한 번만 정의되고 `tokens/vocabulary.ts`가 모아 다시 내보냅니다.

[contract:foundations.vocabulary.one-pair-per-axis]: #

| 짝 (상수 · 타입) | 정의 위치 | 쓰는 prop · tokens 경로 |
|---|---|---|
| `STATUSES` · `Status` | `tokens/colors.ts` | Field · Textarea · Select의 `status` |
| `CHOICE_STATUSES` · `ChoiceStatus` | `tokens/colors.ts` | Checkbox · Radio · Switch의 `status` — `STATUSES`의 부분집합(`error`) |
| `NOTICE_TONES` · `NoticeTone` | `tokens/colors.ts` | Notice의 `tone` — `neutral`과 `STATUSES` |
| `ACCENTS` · `Accent` | `tokens/colors.ts` | Button · IconButton · Badge의 `accent`, `tokens.color.accent.<accent>` |
| `ACCENT_TONES` · `AccentTone` | `tokens/colors.ts` | `tokens.color.accent.<accent>.<tone>` |
| `VARIANTS` · `Variant` | `tokens/color-recipes.ts` | Button · IconButton · Badge의 `variant` |
| `SELECTABLE_VARIANTS` · `SelectableVariant` | `tokens/color-recipes.ts` | 선택된 상태를 soft 면으로 알릴 수 있는 variant — `VARIANTS`의 부분집합 |
| `FILLABLE_VARIANTS` · `FillableVariant` | `tokens/color-recipes.ts` | Paint의 `fill`을 받을 수 있는 variant — `VARIANTS`의 부분집합 |
| `INPUT_VARIANTS` · `InputVariant` | `tokens/color-recipes.ts` | Field · Textarea · Select의 `variant` — `FILLABLE_VARIANTS`의 부분집합 |
| `SEGMENT_VARIANTS` · `SegmentVariant` | `tokens/color-recipes.ts` | SegmentControl의 `variant` |
| `SURFACE_FILLS` · `SurfaceFill` | `tokens/colors.ts` | Surface의 `fill`, Field · Textarea · Select의 `fill`(raised · sunken), `tokens.color.bg.<fill>` |
| `INK_LEVELS` · `InkLevel` | `tokens/colors.ts` | `tokens.color.ink.<level>` |
| `INKS` · `Ink` | `tokens/colors.ts` | Text · Icon의 `ink` — `INK_LEVELS`와 `STATUSES`, 그리고 `inherit` |
| `BORDER_LEVELS` · `BorderLevel` | `tokens/colors.ts` | `tokens.color.border.<level>` |
| `DIVIDER_LEVELS` · `DividerLevel` | `tokens/colors.ts` | Divider의 `level` — `BORDER_LEVELS`의 부분집합 |
| `DEPTHS` · `Depth` | `tokens/colors.ts` | `tokens.color.shadow.<depth>`, Layout elevation이 가진 그림자 깊이 |
| `COLOR_MODES` · `ColorMode` | `tokens/color-modes.ts` | 색 역할 한 벌과 그림자 기하를 묶는 모드 — light · dark |
| `THEME_PREFERENCES` · `ThemePreference` | `tokens/color-modes.ts` | 사용자가 고르는 테마 — 모드 둘과 `system`. `PaperProvider`의 `defaultTheme`, `useTheme().theme` |
| `SURFACE_THEMES` · `SurfaceTheme` | `tokens/color-modes.ts` | Surface의 `theme` — 모드 둘과 주변의 반대인 `inverse` |
| `TEXT_VARIANTS` · `TextVariant` | `tokens/typography.ts` | Text의 `variant`, `tokens.typography.role.<variant>` |
| `TEXT_FAMILIES` · `TextFamily` | `tokens/typography.ts` | Text의 `family` |
| `CONTROL_SIZES` · `ControlSize` | `tokens/control-sizes.ts` | 컨트롤의 `size` |
| `CONTROL_ANATOMIES` · `ControlAnatomy` | `tokens/control-recipes.ts` | Control의 `anatomy`, `controlClass()`의 `anatomy` — 컨트롤 상자가 어떤 부분인지 |
| `CONTROL_FONT_SIZES` · `ControlFontSize` | `tokens/typography.ts` | 컨트롤의 `fontSize` — 컨트롤 상자가 담을 수 있는 `TEXT_VARIANTS`의 부분집합 |
| `CONTROL_PRESETS` · `ControlPreset` | `tokens/typography.ts` | `tokens.typography.preset.<preset>` |
| `EMPHASES` · `Emphasis` | `tokens/typography.ts` | `emphasisRule()`의 인자 — Palette 굵기 이름의 부분집합 |
| `LINK_UNDERLINES` · `LinkUnderline` | `tokens/typography.ts` | Link의 `underline` |
| `SPACES` · `Space` | `tokens/shape.ts` | Box의 `padding`, Stack · Inline · Grid의 `gap`, Inline · Grid의 `rowGap` · `columnGap`, `tokens.shape.inset.<space>`, `tokens.layout.gap.<space>` |
| `DENSITIES` · `Density` | `tokens/shape.ts` | Table의 `density` |
| `DIALOG_SIZES` · `DialogSize` | `tokens/shape.ts` | Dialog의 `size` |
| `PROGRESS_VARIANTS` · `ProgressVariant` | `tokens/shape.ts` | Progress의 `variant` |
| `WEEKDAYS` · `Weekday` | `tokens/shape.ts` | Calendar · RangeCalendar · DatePicker · DateRangePicker의 `firstDayOfWeek` |
| `STAT_SIZES` · `StatSize` | `tokens/shape.ts` | Stat의 `size` |
| `EMPTY_STATE_SIZES` · `EmptyStateSize` | `tokens/shape.ts` | EmptyState의 `size` |
| `HEADER_LEVELS` · `HeaderLevel` | `tokens/shape.ts` | PageHeader의 `level` — page · section |
| `DESCRIPTION_LAYOUTS` · `DescriptionLayout` | `tokens/shape.ts` | DescriptionList의 `layout` — rows · grid |
| `DIMENSIONS` · `Dimension` | `tokens/shape.ts` | Box의 `width` · `height` 이름 값, `tokens.shape.dimension` |
| `MEASURES` · `Measure` | `tokens/shape.ts` | Box의 `measure.<measure>` 폭, `tokens.shape.measure.<measure>` |
| `ICON_SIZES` · `IconSize` | `tokens/shape.ts` | Icon의 `size`, IconButton의 `iconSize` — `TEXT_VARIANTS`의 부분집합 |
| `GLYPHS` · `Glyph` | `tokens/glyphs.ts` | Icon의 `glyph` — 글리프 표 `GLYPH_PATHS`의 이름 |
| `CONTROL_SHAPES` · `ControlShape` | `tokens/shape.ts` | Button · IconButton · Badge · Field · Select · Textarea · SegmentControl · Calendar의 `shape` (Textarea는 `pill` 제외) |
| `SURFACE_RADII` · `SurfaceRadius` | `tokens/shape.ts` | Surface의 `radius` — `radius.surface`의 단계와 `full` |
| `LINE_SIDES` · `LineSide` | `tokens/line-recipes.ts` | Surface · Panel의 `border`가 받는 변, `lineRule()`의 `side` — top · bottom · start · end |
| `LINE_STYLES` · `LineStyle` | `tokens/line-recipes.ts` | `lineRule()`의 `style` — solid · dashed |
| `LINE_WEIGHTS` · `LineWeight` | `tokens/line-recipes.ts` | `lineRule()`의 `weight` — border · emphasis |
| `ELEVATIONS` · `Elevation` | `tokens/layout.ts` | Surface의 `elevation`, `elevation` class 지도의 키 |
| `BREAKPOINTS` · `Breakpoint` | `tokens/layout.ts` | `tokens.layout.breakpoint.<breakpoint>` |
| `CONTAINERS` · `Container` | `tokens/layout.ts` | Box의 `container.<container>` 폭, `tokens.layout.container.<container>` |
| `ALIGNS` · `Align` | `tokens/layout.ts` | Stack · Inline · Grid의 `align` (Stack은 `baseline` 제외) |
| `JUSTIFIES` · `Justify` | `tokens/layout.ts` | Stack · Inline · Grid의 `justify` — 주축 분배 |
| `JUSTIFY_ITEMS` · `JustifyItem` | `tokens/layout.ts` | Grid의 `justifyItems` — 칸 안의 가로 정렬 |
| `ORIENTATIONS` · `Orientation` | `tokens/layout.ts` | Divider의 `orientation`, RovingFocus의 `orientation`(`both` 추가) |
| `MOTION_ROLES` · `MotionRole` | `tokens/motion.ts` | `tokens.motion.role.<role>`, `transition()`의 첫 인자 |
| `STATE_NAMES` · `StateName` | `tokens/state.ts` | 상태 attribute의 이름(`stateSelector()`의 인자) — active · focused · focusVisible · focusWithin · selected · disabled · invalid · required · dragging · dropTarget. attribute 이름은 이 파일 한 곳에서만 씁니다 |
| `PREVIEW_STATES` · `PreviewState` | `tokens/state.ts` | `previewAttributes()`의 인자 — 상태 갤러리가 hover · active · focus를 고정해 그릴 때 |

새 축은 원본 tree에서 파생하거나 `satisfies`로 양방향 묶고 `vocabulary.ts`에 상수·타입 짝으로 공개합니다. 원본 tree에서 파생한 축은 단계를 더하면 상수와 타입이 함께 늘고, `satisfies`로 묶은 축은 한쪽만 늘면 타입 검사가 막습니다.

## 앱에서 쓰기

앱은 `@studio-baeks/paper-ui/tokens`에서 `tokens`를 가져와 stylesheet에서 역할을 고릅니다. 이 entry는 React와 CSS를 import하지 않으므로 서버 컴포넌트와 stylesheet 어디서든 같은 경로로 씁니다. 아래 예시는 패널 하나를 만듭니다.

```ts
import { style } from "@vanilla-extract/css";
import { elevation } from "@studio-baeks/paper-ui";
import { tokens, transition } from "@studio-baeks/paper-ui/tokens";

export const panel = style([elevation.overlay, {
  padding: tokens.shape.inset.lg,
  borderRadius: tokens.shape.radius.surface.lg,
  border: `${tokens.shape.stroke.border} solid ${tokens.color.border.base}`,
  background: tokens.color.bg.raised,
  transition: transition("hover", "background-color"),
}]);
```

예시처럼 stylesheet를 `.css.ts`로 쓰는 앱은 `@vanilla-extract/css`와 번들러 플러그인(예: `@vanilla-extract/vite-plugin`)을 직접 설치합니다. 패키지는 빌드할 때만 vanilla-extract를 쓰고, 배포본은 완성된 CSS(`styles.css`)만 담기 때문입니다.

안쪽 여백은 `tokens.shape.inset`, 형제 사이와 margin·위치 offset은 `tokens.layout.gap`에서 고르고, position·z·그림자는 `elevation` class 하나로 한 번에 붙입니다. `elevation`은 class 지도라 `/tokens`가 아니라 컴포넌트 entry(`@studio-baeks/paper-ui`)에서 나옵니다. 미디어 쿼리는 CSS 변수를 읽지 못하므로 `tokens.layout.breakpoint`는 `"48em"` 같은 값입니다. 사이드바 폭이나 그리드 트랙처럼 그 화면에만 있는 치수는 앱이 직접 씁니다.

스타일을 고르는 순서는 하나입니다. 먼저 Primitive와 Atom의 prop으로 고릅니다. prop에 없는 정적인 값, 상태 selector, 미디어 쿼리는 `.css.ts`의 `style()`과 `styleVariants()`로 쓰고, 하위 요소는 ``globalStyle(`${scoped} …`)``처럼 자기 class 아래의 selector로 고릅니다. 분기점은 `tokens.layout.breakpoint`, 페이지 틀은 `container.content`와 `layout.gutter`, 읽기 폭은 `shape.measure`에서 가져옵니다. inline style은 위치, 퍼센트, 항목마다 다른 표시 값처럼 실행 중에 정해지는 값에만 쓰고 토큰을 넣는 데 쓰지 않습니다. 이름을 손으로 지은 전역 class는 만들지 않고, 글자는 `Text` 역할이나 `typographyRule` · `codeRule` · `emphasisRule`로, 불투명도는 `tokens.color.opacity` 역할로 고릅니다. 앱이 직접 쓰는 길이는 폭, 높이, 그리드 트랙처럼 그 화면의 치수뿐입니다.

## 규칙은 빌드가 지킨다

원칙은 리뷰어의 기억이 아니라 eslint가 지킵니다. 각 규칙 뒤의 이름은 그 규칙을 거는 eslint 규칙입니다. 규칙이 읽는 경로와 예외는 모두 `eslint-rules/manifest.js`에 선언하고, 규칙의 이름과 요약도 그 `RULES`가 정본입니다. 예외를 주석으로 만들지 않습니다.

[contract:guardrails.raw-color.no-color-literals]: #
[contract:guardrails.raw-color.color-owners]: #
[contract:guardrails.source-isolation.package-barrel-only]: #
[contract:guardrails.source-isolation.app-exports-only]: #
[contract:guardrails.source-isolation.inspector-alias]: #
[contract:guardrails.source-isolation.inspector-flow]: #
[contract:guardrails.source-isolation.variable-literal]: #
[contract:guardrails.inline-token.no-token-style]: #
[contract:guardrails.inline-token.declared-runtime]: #
[contract:guardrails.source-numbers.structural-only]: #
[contract:guardrails.source-numbers.media-keys]: #
[contract:guardrails.source-numbers.depth-owners]: #
[contract:guardrails.source-numbers.line-owners]: #
[contract:guardrails.source-numbers.app-roles]: #
[contract:guardrails.layered-styles.package-css-layered]: #
[contract:guardrails.internal-class.no-class-names]: #
[contract:guardrails.global-class.scoped-selectors]: #
[contract:guardrails.no-rule-disable.paper-rules-stay-on]: #
[contract:guardrails.no-rule-disable.reason-required]: #
[contract:guardrails.no-rule-disable.second-pass]: #
[contract:guardrails.manifest.declared-boundaries]: #

<!-- generated:rules.ko -->
<!-- 이 블록은 생성됩니다 — pnpm docs:sync -->
1. **raw 색값 금지** (`paper/raw-color`). 색 원본은 `tokens/palette.ts`의 OKLCH 좌표뿐이고 HEX는 `tokens/color-ladder.ts`가 생성합니다. 이 규칙이 읽는 파일은 패키지 · 앱 · 데모의 소스(`packages/paper-ui/src`, `app/src`, `demos/src`의 `.ts` · `.tsx`)이고, 테스트(`*.test.ts` · `*.test.tsx`)와 그 밖의 스크립트 · 설정 · 문서는 읽지 않습니다. 읽는 파일은 색 리터럴을 손으로 쓰지 않습니다 — HEX, `oklch()` 같은 색 함수, 색을 받는 자리의 이름 있는 색과 CSS 시스템 색 키워드가 모두 막힙니다. 색을 받는 자리는 색을 받는 속성(축약 속성과 같은 파일에서 읽히는 계산된 키 포함), `vars`의 변수, 이름을 읽을 수 없는 계산된 키, DOM style 쓰기입니다. canvas의 `fillStyle` · `strokeStyle`에 쓴 이름 있는 색은 이 자리가 아니라서 통과합니다(HEX와 색 함수는 어디서든 막힙니다). 값은 한 파일 안에서 따라갑니다 — 이름 · 표 · 함수와, 매개변수에 건네는 것(호출 인자 · JSX prop · `.map` · `.forEach` · `styleVariants`의 항목)까지 읽고, 스타일 호출 안에서 읽을 수 없는 함수에 넘긴 글자도 읽습니다. 시스템 색은 `SYSTEM_COLORS`를 거칩니다. 패키지에서 `tokens.color`를 읽는 곳은 paint 층(`primitives/paint/`)과 `styles/`의 class 지도, Icon의 잉크뿐입니다(`manifest.js`의 `COLOR_OWNERS`; `primitives/orders.test.ts`와 `atoms/color-ownership.test.ts`가 backstop).
2. **원본 격리** (`paper/source-isolation`). 원본 값을 읽는 곳은 토큰 층(`tokens/`)뿐입니다. 패키지의 나머지는 tokens 배럴(`tokens/index.ts`)로만 들어가고(바인딩 없는 `variables.css` import와 이름만 담은 `layers.css`는 예외, `tokens/inspect`는 import하지 않음), 앱 · 데모 · fixture는 패키지 소스를 import하지 않고 exports로만 씁니다(`vite.config`가 읽는 boot 스크립트는 `app/vite/theme-boot.ts`가 읽는 하나이고 manifest의 `TOOLING`입니다. 데모의 `vite.config`는 그 플러그인을 가져다 씁니다). Foundations inspector는 자기 시스템 하나를 `@paper-ui/inspect/<시스템>`으로 읽어 글자나 kit의 표시 부품(`Swatch` · `Meter` …)으로만 보여 주고, 그 값은 `style` · `className` · 패키지 컴포넌트의 prop에 닿지 않습니다. `--pui-` 변수는 토큰 층 밖에서 문자열로 쓰지 않습니다 — `tokens`로 읽고 `sourceVars()`로 덮어씁니다. 테스트는 검증 코드라 이 갈래는 받지 않습니다. 같은 규칙이 React Aria 경계도 지키고 테스트도 이것은 받습니다(패턴은 manifest의 `ARIA_BOUNDARY`, 정적 import · `export … from` · `import()` · `import("…")` 타입을 모두 읽습니다): `@react-aria/*` · `@react-stately/*` · `@react-types/*`는 `packages/paper-ui/src/internal/aria` 밖에서 import하지 않고(`@react-stately`는 Calendar의 어댑터 `internal/aria/calendar.ts` 한 곳에서만 씁니다), 어댑터가 Paper의 이름과 타입으로 옮깁니다. 번들한 d.ts에 그 경로가 남으면 `build-types.mjs`가 빌드를 실패시킵니다.
3. **inline style로 토큰 주입 금지** (`paper/inline-token`). 토큰은 `.css.ts` className으로만 적용합니다. 패키지와 앱의 `.ts` · `.tsx`에서 패키지 자신(`@studio-baeks/paper-ui*`)이나 상대 모듈에서 온 값이 `style` 또는 DOM style 쓰기(`el.style.width =` · `setProperty` · `Object.assign(el.style, …)` · `setAttribute("style", …)`)에 닿으면(변수 · 함수 호출 · hook · 구조 분해, 매개변수에 건네는 호출 인자 · JSX prop · `.map` · `.forEach`의 항목을 거쳐도, 던지는 오류는 따라가지 않고) 막습니다. 따라가는 범위는 한 파일입니다 — 파일 밖의 호출자, 객체의 메서드, `.call` · `.apply` · `.bind`, 다른 함수에 넘긴 콜백은 읽지 않습니다. 상대 모듈이 무엇을 돌려주는지는 읽지 않으므로 토큰을 담았다고 봅니다. `.css` 모듈만 자기 class와 변수의 이름을 내보내므로 따라가지 않습니다(`tokens` · `styles` · `internal` 안의 것은 따라갑니다). 실행 중에 정해지는 값만 예외이고 목록은 이것이 전부입니다: Draggable 이동 좌표, Grid track, Floating rank 변수, Floating 앵커 위치, Floating 원본 변수 운반, 호출자가 넘긴 style. 예외 모듈(`internal/aria` · `internal/measure` · `theme/source-carry` · `primitives/drag/useDraggable` · `primitives/float/nestElevation`)은 manifest의 `RUNTIME_STYLE`에 이유와 함께 선언합니다.
4. **숫자는 원본에만** (`paper/source-numbers`). 스타일 자리(`.css.ts`의 vanilla-extract 호출 인자, `.ts` · `.tsx`의 `style`과 DOM style 쓰기)의 숫자 · 단위 · easing은 구조 값(0 · 100% · 50% · 1fr · 45° 배수 · calc의 `/ 2` · `* -1`, 정본은 `eslint-rules/structural.js`)이 아니면 원본의 값입니다. 범주가 없는 속성과 `vars`의 변수 값도 똑같이 읽습니다. 값은 한 파일 안에서 따라갑니다 — 이름 · 표 · 함수와, 매개변수에 건네는 것(호출 인자 · JSX prop · `.map` · `.forEach` · `styleVariants`의 항목 · 기본값)까지 읽고, 스타일 자리에서 읽을 수 없는 함수에 넘긴 숫자도 읽으며, import한 스타일 API는 원래 이름(`style as s`)으로 봅니다. 다른 모듈에서 import한 값, 객체의 메서드, `.call` · `.apply` · `.bind`, 다른 함수에 넘긴 콜백은 읽지 않습니다. 패키지에서는 스타일 속성을 키로 가진 객체 리터럴이 어느 `.ts` · `.tsx`에 있든 스타일 자리입니다 — 그 조각이 import로 stylesheet에 펼쳐질 수 있기 때문입니다. 패키지는 토큰 층 밖에서 간격 · 형태 · 깊이 · 글자 · 투명도 · 시간 · 치수 모두를 역할로 고르고, 앱은 콘텐츠 치수(폭 · 높이 · 그리드 트랙과 그 위치)만 직접 씁니다. 앱의 변수 값은 같은 파일의 규칙이 그 변수를 치수로 읽을 때만 치수입니다. 미디어 · container 쿼리의 길이는 `tokens.layout.breakpoint`나 `APP_DIMENSION_MODULES`의 import로만 적고, 읽을 수 없는 쿼리는 막습니다. 깊이(`zIndex` · `boxShadow` · `filter`)는 Surface와 Floating의 stylesheet, 그리고 등장의 흐림을 쓰는 Motion의 stylesheet(manifest의 `ELEVATION_OWNERS`)나 elevation 조각의 spread, 안쪽 선은 `strokeRing()`에서만 나옵니다. border의 두께와 모양은 `lineRule` · `lineFrame`의 spread에서만 나옵니다(manifest의 `LINE_OWNERS`). 앱은 공개된 `lineRule`을 펼치고, `lineFrame`은 패키지 코드만 씁니다. 앱은 Typography Palette를 읽지 않습니다 — 공개 트리에 없고, 그것을 보여 주는 Typography inspector는 `@paper-ui/inspect/typography`로 읽습니다. 한 화면의 치수 모듈(`pages/demo/layout.ts`)은 `APP_DIMENSION_MODULES`에 선언합니다.
5. **패키지 CSS는 레이어 안에** (`paper/layered-styles`). 패키지 `.css.ts`는 vanilla-extract의 규칙 API(`style` · `styleVariants` · `globalStyle` · `globalLayer` …)를 직접 import하지 않고 `tokens/layers.css.ts`의 `layered(name)`으로 규칙을 만듭니다. 그래서 모든 규칙이 cascade layer `pui` 안에 들고, 레이어 밖의 앱 CSS가 로드 순서와 무관하게 이깁니다. 레이어를 정의하는 `layers.css.ts`만 예외이고, `keyframes` · `createVar` · `fallbackVar` · `createGlobalVar`는 그대로 씁니다.
6. **내부 class 이름 문자열 금지** (`paper/internal-class`). 패키지(`packages/paper-ui/src`) · 앱(`app/src`) · fixture(`fixtures/`) · 테스트(`tests/`)는 `pui-` 뒤에 글자가 오는 문자열(템플릿, `pui-`로 끝나는 왼쪽 글자의 `+`, 정규식 포함)을 쓰지 않습니다. 공유 축의 class는 resolver가 `styles/`의 typed map(`fillClass` · `inkClass` · `accentVariantClass` · `spaceClass`)을 인덱싱해 고르고 이름은 빌드가 짓습니다. 변수 `--pui-*`와 속성 `data-pui-*`는 이 규칙을 통과합니다(변수 문자열은 원본 격리가 막습니다). 패키지 안에서만 그 이름이 class가 아닐 수 있고 놓인 자리가 그것을 말합니다 — 요소의 id(`id` · `htmlFor` · `…Id` 바인딩), 저장 키(`…KEY` · `…Key` 바인딩과 storage 호출의 첫 인자), 테스트의 부정 단언(`.not`). `.pui-` selector와 class 자리가 읽는 바인딩은 그래도 class입니다.
7. **손으로 지은 전역 class 금지** (`paper/global-class`). 앱 `.css.ts`의 `globalStyle` selector는 scoped class에서 시작합니다. 요소 · `:root` selector는 `site/shell.css.ts`(manifest의 `GLOBAL_SELECTOR_FILES`)뿐이고, 전역 keyframes와 전역 변수 이름은 짓지 않습니다.
8. **규칙은 주석으로 끄지 않음** (`paper/no-rule-disable`). paper 규칙은 `eslint-disable` 주석으로 끄지 않고, 예외는 `eslint-rules/manifest.js`에만 선언합니다. 다른 규칙을 끄는 주석은 `-- 이유`를 달고, 아무것도 가리지 않는 disable 주석도 오류입니다. `pnpm lint`는 두 번 돕니다 — 두 번째 판(`eslint.paper.config.js`)은 paper 규칙만 주석 설정을 끈 채 읽어서 `/* eslint paper/…: "off" */` 같은 설정 주석도 아무것도 끄지 못합니다.
<!-- /generated:rules.ko -->

[contract:foundations.class-maps.follow-vocabulary]: #
값만 원본에서 나오는 것이 아닙니다. 어휘 상수와 타입, class 지도의 키도 같은 원본 tree를 돌아 만들어지므로, 원본에 단계를 더하면 상수 · 타입 · class가 함께 늘고 어휘 밖의 이름은 타입에서 걸립니다.

[contract:guardrails.verify.order]: #
이 검사는 사람이 기억해서 돌리지 않습니다. 패키지 build는 lint와 typecheck를 통과해야 번들을 만들고, 배포 전(`prepublishOnly`)에는 `pnpm verify`가 lint · typecheck · 단위 테스트 · build · smoke:dist · e2e를 이 순서로 돌립니다. CI도 같은 순서로 돌리되, 앞의 검사가 통과하면 e2e를 브라우저별 job 넷(Chromium 둘 · Firefox · WebKit)으로 나눠 동시에 돌립니다.

[contract:guardrails.a11y.polymorphic]: #
접근성도 같은 방식으로 지킵니다. `eslint-plugin-jsx-a11y`가 `as`로 바뀐 요소까지 읽도록 설정되어 있어, `<Box as="button">` 같은 경우도 검사합니다. 이 검사가 요소로 읽는 것은 `Box`의 `as`뿐이라, `Surface`나 `Link`처럼 자기 요소를 고르는 컴포넌트는 요소로 읽지 않습니다.

[contract:guardrails.a11y.label-controls]: #
`<label>` 안에 넣은 `Checkbox` · `Radio` · `Switch` · `Field` · `Select` · `Textarea` · `Slider` · `Progress`는 label이 감싼 컨트롤로 읽히므로, 따로 `htmlFor`를 달지 않아도 `label-has-associated-control`에 걸리지 않습니다.
