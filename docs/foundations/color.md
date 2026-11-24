# Color

Color는 면·잉크·경계·의미색·상태 tint를 정하는 시스템입니다. 베이스는 흰색과 검정 둘뿐이고, 색(blue·green·amber·red)은 상태·포커스·링크처럼 의미가 있는 자리에만 작게 얹습니다. [1차 시스템](README.md#1차와-2차)이라 다른 시스템을 읽지 않습니다.

색은 한 방향으로만 흐릅니다.

```text
palette.ts (OKLCH 원본 + 조립) ──호출──> color-ladder.ts (순수 색 계산)
       │
       └── 완성된 OKLCH 좌표 + HEX Palette Token
                         ↓
        colors.ts (COLOR_SELECTION: 테마별 역할 → Palette 경로) → CSS 변수 → 화면
```

## Palette — 원본

[contract:foundations.color.palette-source]: #
`tokens/palette.ts`가 유일한 색 원본입니다. 중립 ramp 하나와 accent ramp 넷(blue·green·amber·red)의 OKLCH 기준점, 그리고 `alpha05`~`alpha95` 고정 opacity 단계를 가집니다. 기준점 사이는 OKLCH에서 보간하고, sRGB 밖으로 나가는 색만 chroma를 줄여 담습니다. 이 계산은 `color-ladder.ts`의 순수 함수가 맡고, `color-ladder.ts`는 palette 데이터를 import하지 않아 의존이 한 방향으로 유지됩니다.

[contract:foundations.color.palette-theme-free]: #
Palette는 테마와 무관합니다. 테마를 바꿔도 ramp는 그대로이고, light·dark 의미 역할이 같은 ramp에서 서로 다른 단계를 고를 뿐입니다.

[contract:foundations.color.palette-table]: #

| ramp | 단계 | 비고 |
|---|---|---|
| neutral | 0 · 50 · 100 · 150 · 200 · 300 · 400 · 500 · 600 · 650 · 700 · 800 · 875 · 900 · 925 · 950 | hue 286°·낮은 chroma의 cool neutral. 0이 가장 밝고 950이 가장 어둡습니다 |
| blue · green · amber · red | 50 ~ 950 (14단계) | 같은 번호는 네 hue에서 같은 OKLCH 명도입니다 |
| alpha | 05 ~ 95 | neutral 0과 950 끝점에 고정 opacity를 얹은 반투명 단계 |

[contract:foundations.color.between-steps]: #
`150`·`650`·`875`·`925` 같은 중간 단계는 앞뒤 기준점 사이를 보간해 만듭니다. 어느 두 기준점 사이의 어디쯤인지는 `NEUTRAL_BETWEEN`이 단계마다 적습니다. `925`는 다크의 raised 면처럼 950 바로 위에 떠야 하는 자리를 위해 있습니다. amber는 밝은 단계(90°)에서 노랑을 유지하다가 400부터 주황(65°)으로 넘어가고, 200·300의 chroma를 완만하게 올려 채도가 갑자기 튀지 않게 했습니다. 이 보정은 조립 코드의 분기가 아니라 `ACCENT_IDENTITIES.amber`의 `paleHue`와 `chromaRatio` 데이터입니다.

[contract:foundations.pages.palette-chips]: #
Palette Token은 내부 이름입니다. 컴포넌트와 앱은 import하지 않고, 의미 역할만 고릅니다. 생성된 단계는 Playground [Color](/playground/foundations/color)에서 확인합니다. Palette 행렬은 accent의 단계 축(50 … 950)을 보여주고, neutral 0·875와 alpha 단계는 역할 카드에서 Palette Token 이름으로 나옵니다. 칩에 포인터를 올리면 HEX가 보입니다. OKLCH와 gamut의 검증은 palette 테스트가 맡습니다.

## 의미 역할

[contract:foundations.color.one-selection]: #
화면이 쓰는 색 이름입니다. 모든 역할은 테마마다 Palette Token 하나를 고르고, 다른 역할을 참조하거나 색을 계산하지 않습니다. 그 선택은 `colors.ts`의 `COLOR_SELECTION`(테마별 역할 → Palette 경로) 한 표에 있고, `COLOR_VALUES`는 그 표에서 파생합니다. 그래서 모든 leaf는 생성된 Palette Token과 값이 같고, Playground [Color](/playground/foundations/color)의 각 칸은 이 표를 읽어 Palette Token 이름을 보여줍니다.

[contract:foundations.color.role-paths]: #

| 시스템 | 경로 | 역할 |
|---|---|---|
| Surface | `bg.<level>` | `canvas` · `raised` · `sunken` |
| Control | `control.<role>` | `track` · `knob` · `thumb` · `field` · `mark` · `chosen` |
| Ink | `ink.<level>` | `primary` · `secondary` · `tertiary` |
| Border | `border.<level>` | `base` · `strong` · `hover` |
| Accent | `accent.<name>.<tone>` | `primary` · `info` · `success` · `warning` · `error` × `solid` · `wash` · `ink` · `soft` · `subtle` |
| Interaction | `interaction.<state>` | `bgHover.onSurface` · `bgHover.onPrimarySolid` · `bgHover.onAccentSolid` · `selected` · `active` · `focus` · `link` |
| Overlay | `overlay.<role>` | `scrim` |
| Shadow | `shadow.<depth>` | `floating` · `lifted` · `resting` · `inset` |
| Opacity (`COLOR_VALUES` 밖) | `opacity.<role>` | `disabled` · `subdued` |
| Marker | `marker.<role>` | `fill` · `ink` |

각 역할이 고르는 단계는 다음과 같습니다.

[contract:foundations.color.role-table]: #

<!-- generated:color-roles -->
<!-- 이 블록은 생성됩니다 — pnpm docs:sync -->
| 역할 | Light | Dark |
| --- | --- | --- |
| `bg.canvas` | neutral.100 | neutral.950 |
| `bg.raised` | neutral.0 | neutral.925 |
| `bg.sunken` | neutral.150 | neutral.950 |
| `control.track` | neutral.150 | neutral.875 |
| `control.knob` | neutral.0 | neutral.400 |
| `control.thumb` | neutral.0 | neutral.800 |
| `control.field` | neutral.0 | neutral.875 |
| `control.mark` | neutral.0 | neutral.875 |
| `control.chosen` | neutral.150 | neutral.800 |
| `ink.primary` · `secondary` · `tertiary` | neutral.925 · 700 · 500 | neutral.100 · 400 · 500 |
| `border.base` · `strong` · `hover` | neutral.200 · 300 · 400 | neutral.875 · 800 · 700 |
| `interaction.bgHover.onSurface` | alpha05.neutral.950 | alpha05.neutral.0 |
| `interaction.bgHover.onPrimarySolid` | alpha10.neutral.0 | alpha10.neutral.950 |
| `interaction.bgHover.onAccentSolid` | alpha15.neutral.950 | alpha15.neutral.950 |
| `interaction.selected` · `active` | alpha15.neutral.950 · alpha15.neutral.950 | alpha10.neutral.0 · alpha15.neutral.0 |
| `interaction.focus` | blue.600 | blue.400 |
| `interaction.link` | blue.700 | blue.300 |
| `overlay.scrim` | alpha30.neutral.950 | alpha60.neutral.950 |
| `shadow.floating` · `lifted` · `resting` | alpha10.neutral.950 · alpha10.neutral.950 · alpha10.neutral.950 | alpha60.neutral.950 · alpha45.neutral.950 · alpha10.neutral.0 |
| `shadow.inset` | alpha10.neutral.950 | alpha45.neutral.950 |
| `marker.fill` | marker | marker |
| `marker.ink` | neutral.950 | neutral.950 |
<!-- /generated:color-roles -->

[contract:foundations.color.surface-ladder]: #
면은 앞에서 뒤로 `raised` > `canvas` > `sunken` 순서로 물러납니다. 라이트는 세 단계가 모두 다르고, 다크는 두 단계입니다 — 페이지(`canvas`)가 이미 가장 깊은 단계라 `sunken`이 같은 neutral.950을 씁니다. 그래서 다크에서 canvas 위의 sunken 면은 면 색이 아니라 경계로 구분하고, raised 위에서는 두 모드 모두 물러나 보입니다. 이 순서는 `SURFACE_ORDER`에 선언되어 있고, 두 모드에서 명도가 앞에서 뒤로 줄어드는지와 모든 잉크가 모든 면 위에서 4.5:1 이상인지(라이트의 `ink.tertiary`는 예외이고 [대비 계약](#대비-계약)에 적혀 있습니다)를 단위 테스트가 지킵니다.

[contract:foundations.color.control-track]: #
`control.track`은 Switch · SegmentControl · Slider의 트랙과 진행 막대의 홈처럼 컨트롤 안에 박힌 면입니다. 그 위에 서는 것이 `control.knob`(꺼진 Switch의 손잡이)와 `control.thumb`(SegmentControl의 칸)입니다. 선 두른 SegmentControl은 트랙 없이 입력 틀의 면 위에 서고, 고른 칸은 `control.chosen` 면입니다 — 라이트는 트랙의 회색, 다크는 틀이 이미 그 회색이라 한 단계 위입니다. `control.field`는 면을 고르지 않은 입력 틀의 면, `control.mark`는 꺼진 표식의 면이고, 둘 다 어디에 놓이든 흰 면에 회색 선 한 줄로 섭니다. 다크에서는 흰 면에 해당하는 `bg.raised`가 카드 면과 같아서 한 단계 밝은 neutral.875에 섭니다. `bg` 밖에 따로 둔 이유는 컨트롤의 세부가 일반 페이지 면으로 번지지 않게 하기 위해서입니다. 포커스 링의 색은 `interaction.focus`가 갖고, 두께와 offset은 [Shape](shape.md)이, 그림자의 기하는 [Layout](layout.md)의 elevation이 갖습니다.

[contract:foundations.color.shadow-depths]: #
[contract:foundations.color.marker]: #
`marker`는 형광펜 하나의 역할입니다. `fill`은 Palette의 안료 하나(`marker`)이고 램프가 없습니다. 면이나 상태로 넓어지지 않는 색이기 때문입니다. 이 안료는 종이만큼 밝아서 그 위 글자 `ink`는 두 모드 모두 어두운 `neutral.950`이고, 대비는 16:1을 넘습니다.

그림자의 색은 층 이름이 아니라 깊이로 부릅니다. `floating`은 팝오버·대화상자·알림처럼 떠 있는 층의 그림자 색이고, `lifted`는 살짝 들린 층의 그림자 색입니다. 라이트에서는 두 값이 같고 다크에서만 갈립니다(60 대 45). `resting`은 제자리에 있는 면이 선 대신 가장자리를 세우는 그림자 색이고(다크에서는 기하가 0이라 아무것도 그리지 않습니다), `inset`은 컨트롤의 트랙처럼 안으로 들어간 자리의 그림자 색입니다. 기하와 쓰임은 [Layout](layout.md)이 갖습니다. 이 시스템에서 "overlay"는 떠 있는 층(Floating · elevation `overlay` · `overlay.scrim`)만 가리키고, 면 위에 얹는 상태 wash는 tint라고 부릅니다.

[contract:foundations.color.opacity]: #
`opacity`는 팔레트 단계가 아니라 alpha 단계 하나를 값으로 씁니다. `disabled`는 alpha 50(0.5), `subdued`는 alpha 70(0.7)이고 어떤 테마에서도 같습니다. 선택표 밖에 있어서 위 표와 Playground Color에는 나오지 않습니다.

[contract:foundations.color.interaction-states]: #
`interaction`의 상태 역할은 뜻이 서로 다릅니다. `active`는 중립 항목이 눌리는 동안의 면, `selected`는 중립 항목이 선택된 면, `focus`는 입력이 향하는 자리 — 키보드 포커스 링과 drop 대상의 경계 — 입니다. 항목은 이 면을 `tokens/color-recipes.ts`의 `itemProfile`(hover는 `bgHover.onSurface`, 눌림은 `active`, 선택은 `selected`)에서 읽고, 눌림이 선택을, 선택이 hover를 이깁니다.

[contract:foundations.color.selected-equals-active-light]: #
라이트에서 `selected`와 `active`는 둘 다 `alpha15.neutral.950`으로 같은 값입니다(다크는 `alpha10`과 `alpha15`). 그래서 라이트에서 선택된 항목을 누르는 동안에는 면이 더 짙어지지 않습니다. 눌림을 가르는 새 단계는 만들지 않고, 같은 값이라는 사실을 문서로 남기기로 했습니다. 이 둘 중 하나만 바꾸면 단위 테스트가 실패합니다.

[contract:foundations.color.link]: #
링크의 색은 `interaction.link`입니다. 지금은 blue.700 · blue.300을 고르고, 다크에서는 `accent.info.ink`와 같은 단계지만 뜻이 다른 역할입니다. info는 상태를 알리고 link는 눌러서 이동할 수 있다는 표시라, 상태색을 바꿔도 링크가 따라 움직이지 않습니다. 링크는 모든 면 위에서 4.5:1 이상입니다.

## 테마 스코프

[contract:foundations.theme.modes]: #
테마는 색 역할 전체와 Layout의 그림자 기하를 한 묶음(**모드**)으로 고르는 일입니다. 모드는 light · dark 둘이고, `<html>`이나 요소에 건 `data-pui-theme` 속성이 정합니다.

[contract:foundations.theme.system-fallback]: #
`<html>`에 속성이 없으면 OS의 `prefers-color-scheme`이 모드를 정합니다. `:root`는 light이고, OS가 dark이면서 속성이 없을 때만 `:root:not([data-pui-theme])`가 dark 묶음을 덮습니다. 속성이 있으면 OS와 무관하게 그 값이 이깁니다. 스타일시트와 엔진(`readRootMode`)이 같은 규칙을 씁니다.

[contract:foundations.theme.scope-roles]: #
스코프 안에서는 세 가지가 달라집니다. 스코프 요소 자신이 그 모드의 고유 역할(면·잉크·경계·accent …)과 `color-scheme`을 갖습니다. 상속되는 글자색 `ink.primary`를 스코프마다 다시 선언하므로, 스코프 안의 글자는 바깥 모드가 아니라 스코프의 모드를 따릅니다(특정도가 0이라 class가 정한 색은 그대로 이깁니다). 그리고 지면 역할은 스코프의 자식부터 그 모드로 바뀝니다.

[contract:foundations.theme.ground-roles]: #
지면 역할은 요소 바깥, 그 요소가 서 있는 지면에 그려지는 값입니다 — 포커스 링 색(`interaction.focus`), 그림자 색(`shadow.*`), 그림자 기하(`--pui-layout-shadow-<depth>-<i>`). 그래서 어두운 스코프 요소가 드리우는 그림자와 포커스 링은 바깥 지면의 모드로 그려지고, 그 안의 자식이 드리우는 것은 스코프의 모드로 그려집니다. 그림자는 변수 하나로 구워 두지 않고 쓰이는 요소에서 기하 변수와 그림자 색을 이어 붙이므로([Layout](layout.md)), 스코프가 어느 쪽을 바꿔도 따라옵니다. 이 역할을 앱에서 바꾸는 규칙은 [Installation](../get-started/install.md#원본-덮어쓰기)에 있습니다.

## 대비 모드

[contract:foundations.color.contrast-more-roles]: #
`prefers-contrast: more`에서는 조용한 역할 넷만 한 단 올립니다. 경계는 모든 면 위에서 3:1 이상, `ink.tertiary`는 4.5:1 이상이 되고 나머지 역할은 그대로입니다. 올린 값은 `COLOR_CONTRAST_MORE`에 모드별로 적혀 있고, 기본 묶음 뒤에 같은 스코프 선택자로 굽기 때문에 우선순위가 기본 묶음과 같습니다.

[contract:foundations.color.contrast-more]: #

| 역할 | Light | Dark |
|---|---|---|
| `border.base` · `strong` · `hover` | neutral.600 · 650 · 700 | neutral.600 · 500 · 400 |
| `ink.tertiary` | neutral.700 | neutral.400 |

선택된 면은 옅게 깔려 색만으로는 경계가 모자랄 수 있어, 이 모드에서는 선택된 중립 항목이 `ink.primary` 1px 안쪽 선(`strokeRing`)을 더 얻습니다. 선택을 색 하나에만 기대지 않게 하는 비색 단서입니다.

## 대비 계약

[contract:foundations.color.contrast-contract]: #
글자는 4.5:1입니다. 라이트의 `ink.tertiary`만 예외입니다 — 읽지 않고 지나가도 화면을 쓰는 데 지장이 없는 글자(placeholder, 비어 있는 Select, 목록의 그룹 이름, 캡션의 덧붙임)라 일부러 물러나 있고, 흰 면 3.1:1 · canvas 2.9:1 · sunken 2.6:1입니다. `prefers-contrast: more`에서는 neutral.700으로 올라가 모든 면에서 4.5:1을 넘고, 다크의 `ink.tertiary`는 모든 `bg` 면(raised · canvas · sunken) 위에서 4.5:1 이상입니다. 컨트롤 면 위에서는 다릅니다 — 다크 placeholder는 `control.field` · `mark` · `track`(neutral.875) 위에서 4.32:1, `control.chosen` · `thumb`(neutral.800) 위에서 3.29:1이라 4.5:1에 못 미치고 3:1은 넘습니다. 기본 Field의 placeholder가 이 경우이고, 단위 테스트가 이 비율을 고정합니다. 다크 tertiary의 단계를 올릴지는 정해지지 않았습니다. 그래서 그 글자가 없으면 무엇을 해야 할지 모르게 되는 자리에는 tertiary를 쓰지 않습니다. 컨트롤과 그 상태를 알리는 표식은 3:1입니다 — 스위치의 켜진 트랙, 체크 면과 그 위의 표식, 포커스 링, 오류 경계. 꺼진 선택 표식은 입력칸처럼 흰 면에 회색 선 한 줄(`border.base`)로 섭니다. 입력칸은 연한데 표식만 진하면 한 화면에서 어긋나기 때문입니다. Switch는 손잡이가 앉을 `control.track` 트랙이 면입니다. 켜진 Switch는 primary solid 트랙과 `accent.primary.wash` 손잡이이고, 켜짐은 면(최소 15:1)이 알립니다.

[contract:foundations.color.receding-captions]: #
Sidebar.Group의 제목과 Select.Group의 라벨은 일부러 `ink.tertiary`를 씁니다. 목록을 나누는 구역 이름이라 물러나 있는 글자이고, 읽지 않고 지나가도 항목을 고르는 데 지장이 없습니다. 달력의 요일 머리글은 이것과 다르게 `ink.secondary`입니다.

[contract:foundations.color.non-text-contrast]: #
단위 테스트(`tokens/color.test.ts`)가 두 테마의 모든 면(raised · canvas · sunken) 위에서 표식의 켜진 면(`accent.primary.solid`), 포커스 링, 오류 테(`accent.error.ink`)가 3:1 이상임을, 꺼진 트랙이 켜진 트랙과 3:1 이상 갈리고 켜진 트랙 위의 손잡이와 체크(모두 `accent.primary.wash`)가 3:1 이상임을 지킵니다. 다크 `accent.ink`는 모든 다크 면 위에서 4.5:1 이상으로 라이트와 같고, hover · selected · active의 tint를 면에 깐 자리 위의 `ink.primary`도 4.5:1 이상입니다.

[contract:foundations.color.non-text-exceptions]: #
명시된 예외는 셋입니다. 첫째는 입력과 꺼진 선택 표식의 경계입니다. 둘 다 `border.base` 선 한 줄로 서서 3:1에 못 미칩니다. 라벨 · placeholder · 포커스 링이 입력의 존재를 보완하고, `prefers-contrast: more`에서는 그 선이 짙어지며 꺼진 표식은 `border.strong` 선으로 바뀝니다. 꺼진 표식은 옆의 라벨과 포커스 링이 보완합니다. 둘째는 옅게 깔린 selected 면(accent `soft`, `interaction.selected`, 선 두른 SegmentControl의 `control.chosen`)입니다. `aria-pressed` · `aria-current` · `aria-checked`와 `ink.primary`가 선택을 보완하고(고른 칸은 앞의 체크도 보탭니다) `prefers-contrast: more`에서 `ink.primary` 안쪽 테를 얻습니다. selected · active 면 위의 글자는 `ink.primary`만 씁니다. 셋째는 꺼진 Switch의 손잡이입니다. `control.track` 위의 `control.knob` 손잡이는 라이트 1.19:1, 다크 6.48:1이고 라이트에는 그림자가 더해집니다. 켜진 트랙이 꺼진 트랙과 3:1 이상 갈리므로, 켜짐과 꺼짐은 트랙이 말하고 손잡이의 자리가 보탭니다. 단위 테스트는 앞의 두 예외가 실제로 3:1 아래임을 확인해 목록이 거짓이 되지 않게 합니다. 이 셋과 별개로, 상태색의 `solid`(혼자 서는 점이나 chip의 채움)는 팔레트의 값 그대로이고 일부 면 위에서 3:1에 못 미칩니다 — 다크는 raised 면과 꺼진 트랙 위에서 대략 2.2~3.3, 라이트 `warning`은 canvas와 sunken 위에서 2.6~2.9입니다. 그래서 점이나 chip은 곁의 글자가 뜻을 나르고 색은 그것을 거듭 알릴 뿐이며, 단위 테스트가 이 범위를 지킵니다.

## Forced colors

[contract:foundations.color.forced-colors]: #
Windows 고대비처럼 OS가 색을 정하는 모드(`forced-colors: active`)에서는 대부분의 요소를 OS에 맡깁니다. 상태가 배경에만 기대는 자리 — 선택 표식, Spinner, selected 면, Badge의 점 — 만 `forced-color-adjust: none`으로 빼고 시스템 색으로 직접 그립니다. 시스템 색 이름은 `SYSTEM_COLORS`(`Canvas` · `CanvasText` · `ButtonFace` · `ButtonText` · `Highlight` · `HighlightText` · `GrayText` · `LinkText` · `Mark` · `MarkText`)만 적어 두고, 값은 OS가 정합니다. hover는 Highlight 경계, 비활성은 GrayText, 포커스 링은 Highlight입니다. 선택 표식은 Canvas 면과 ButtonText 테에서 켜지면 Highlight 면과 HighlightText 표식이 되고, Switch의 테는 같은 안쪽 테(`strokeRing`)로 ButtonText · Highlight를 그립니다. Divider는 background가 아니라 border로 그어 이 모드에서도 남습니다. 면과 그림자로만 서던 것 — 떠 있는 면(Select의 목록 · DatePicker의 패널 · Dialog)과 Panel — 은 1px 테두리를 얻고, RangeCalendar의 띠는 위아래 ButtonText 선으로 남습니다. Calendar와 RangeCalendar에서 고른 날(범위의 양 끝)은 Highlight 면과 HighlightText 글자가 됩니다. 이 모드의 표식별 모습은 [States](../atoms/states.md#대비--forced-colors--prefers-contrast--target)에 있습니다.

## Accent

[contract:foundations.color.accent-tones]: #
`primary`와 네 상태색은 같은 다섯 tone을 공유합니다. `primary`는 neutral이고, `info`·`success`·`warning`·`error`는 각각 blue·green·amber·red ramp에서 고릅니다. 이 시스템에는 `primaryColor`가 없습니다 — 1차 행동도 검정입니다.

[contract:foundations.color.tone-table]: #

<!-- generated:color-tones -->
<!-- 이 블록은 생성됩니다 — pnpm docs:sync -->
| tone | 쓰는 곳 | Light | Dark |
| --- | --- | --- | --- |
| `solid` | 채운 면, 상태 점 | 600 (primary 950) | 600 (primary 50) |
| `wash` | solid 위 글자 | 50 (primary 0) | 50 (primary 950) |
| `ink` | soft·hairline·ghost 위 글자와 의미색 글자 (링크는 `interaction.link`) | 650 (primary 925) | 300 (primary 100) |
| `soft` | soft variant의 옅은 면 | 100 (primary 150) | 925 (primary 875) |
| `subtle` | muted variant의 글자 | 700 (primary 700) | 400 (primary 500) |
<!-- /generated:color-tones -->

[contract:foundations.color.tone-steps]: #
tone마다 고르는 단계는 `ACCENT_TONE_STEPS`(상태색)와 `PRIMARY_TONE_STEPS`(primary)의 [light, dark] 쌍입니다. 이 표를 벗어나는 조합은 `STATUS_EXCEPTIONS`에 status 이름으로 적고, pigment 이름으로는 분기하지 않습니다. light `error`의 `ink`는 표보다 한 단 밝은 red.600입니다. soft 면에 hover tint가 얹혀도 4.5:1을 넘는 600은 빨강뿐이기 때문입니다.

[contract:foundations.color.warning-solid-white-label]: #
light `warning`은 의도된 예외입니다. `STATUS_EXCEPTIONS.warning`이 light의 `solid`를 amber.400, `wash`를 흰색(neutral.0)으로 바꿔 면 위의 흰 글자 대비가 4.5:1에 못 미치지만(hover에서는 tint가 면을 어둡게 해 조금 오르지만 역시 못 미칩니다), 중간 밝기의 주황 채움이 시각적으로 맞다고 판단해 남겨 두었습니다. 이 이유로 4.5:1 아래에 두는 조합은 이것 하나입니다.

[contract:foundations.color.dark-error-muted-hover]: #
또 하나는 쉬는 모습이 아니라 hover입니다. 다크 `error`의 `muted` 글자(`subtle`)는 모든 지면 위에서 4.5:1 이상이지만, `raised` 위에 `bgHover.onSurface` tint가 얹히면 4.5:1에 0.02쯤 못 미칩니다. tint는 이미 가장 옅은 alpha 단계라 더 줄일 수 없고, 글자를 밝히면 Color 역할이 바뀝니다. 이 예외를 받아들일지 다크 `error.subtle`을 밝힐지는 아직 정하지 않았고, 그 결정을 기다리는 동안 기록으로 남깁니다. 단위 테스트가 이 한 자리를 이름으로 지목하고, 더 나빠지거나 다른 조합으로 번지면 실패합니다. 나머지 조합은 쉬는 모습과 hover 모두 4.5:1을 지킵니다.

[contract:foundations.color.light-success-ghost-hover]: #
라이트 `success`의 `ghost` 글자(`ink`)는 쉴 때 모든 지면 위에서 4.5:1 이상이지만, 가장 진한 지면인 `sunken` 위에 `bgHover.onSurface` tint가 얹히면 4.40:1입니다. `sunken`이 neutral.150으로 내려오면서 생긴 자리입니다. 단위 테스트가 이 한 자리도 이름으로 지목합니다.

[contract:foundations.color.status-dots]: #
상태 점은 두 가지입니다. 독립 상태 점은 accent `solid`를, 글자 옆에 붙는 점은 그 글자의 잉크를 씁니다.

상태색은 상태에만 씁니다. 브랜드 라벨이나 팀 같은 분류는 상태가 아니므로 `primary`로 그립니다. 사람이나 작업 공간의 표식처럼 색이 면을 채우는 마크는 `accent.primary`의 `solid` 면과 `wash` 글자(옅게 하려면 `soft` 면과 `ink` 글자)이고, `ink`를 배경에 쓰거나 `bg`를 글자에 쓰는 교차로 반전 면을 만들지 않습니다. 진행 막대의 홈은 `control.track`, 채움은 accent의 `solid`입니다.

## Accent × variant

[contract:foundations.color.variant-recipe]: #
Atom은 색을 직접 고르지 않고 `accent`와 `variant` 두 축을 말합니다. 이 조합이 어떤 tone을 쓰는지는 `tokens/color-recipes.ts`의 `VARIANT_RECIPE`가 한 곳에서 정하고, `accentProfile`과 Playground [Color](/playground/foundations/color)의 Accent × variant 표가 같은 표를 읽습니다.

[contract:foundations.color.profile-shape]: #

| variant | 면 | 글자 | hover | selected |
|---|---|---|---|---|
| `solid` | `solid` | `wash` | `bgHover.onPrimarySolid`(primary) 또는 `onAccentSolid` tint | 없음 |
| `soft` | `soft` | `ink` | `bgHover.onSurface` tint | 없음 |
| `framed` | `soft` + `border.base` 실선 | `ink` | `bgHover.onSurface` tint | 없음 |
| `hairline` | `fill` + `border.base` 실선 | `ink` | `border.hover` | 그 accent의 `soft` 면, 선은 그대로 |
| `dashed` | `fill` + `border.base` 점선 | `subtle` | `border.hover` | 없음 |
| `ghost` | `fill` | `ink` | `bgHover.onSurface` tint | 그 accent의 `soft` 면 + `border.base` 실선 |
| `muted` | `fill` | `subtle` | `bgHover.onSurface` tint | 그 accent의 `soft` 면 + `border.base` 실선, 글자는 `ink` |

[contract:foundations.color.variant-fill]: #
`solid` · `soft` · `framed`는 면을 스스로 칠합니다. 나머지 넷(`FILLABLE_VARIANTS`)은 선과 글자만 정하고, 면은 `fill`이 Surface와 같은 사다리(raised · canvas · sunken)에서 고르며, 안 주면 놓인 곳이 비칩니다. 입력의 틀은 `hairline`과 `ghost`(`INPUT_VARIANTS`)만 받고, 기본은 `hairline`입니다. `fill`을 주지 않으면 `control.field` 흰 면입니다([Atoms](../atoms/README.md)).

선택된 상태를 알릴 수 있는 variant는 `SELECTABLE_VARIANTS`(`hairline` · `ghost` · `muted`)입니다. 선택되면 셋 다 `framed`와 같은 모습(그 accent의 `soft` 면을 지면의 선 한 줄이 두른 것)이 됩니다. 면만 깔면 포인터가 올라간 모습과 구별되지 않아서 선이 함께 섭니다. 다크에서는 그 선이 면과 같은 회색이라 면이 선택을 나타내는데, 그 면은 hover 면과 아주 조금만 갈리므로 선택은 면만으로는 약하게 알려집니다. `prefers-contrast: more`에서는 안쪽 고리가 더해집니다. 선이 없던 컨트롤은 선택되는 동안 선의 자리를 얻고, 크기는 그대로입니다. 면이 없어서 선택된 모습이 따로 필요한 variant들이고, `solid` · `soft` · `framed`는 이미 면이 있어, `dashed`는 넣을 자리를 말하는 표시라 selected가 없습니다. 선택은 `data-selected`나 `aria-current`가 알리고 `Paint`의 `selected`가 `data-selected`를 답니다. 선택된 면 위의 hover는 경계를 올리지 않고 tint만 얹습니다. tint는 면(`backgroundColor`)을 바꾸지 않고 면 위에 깔린 한 겹 `--pui-state-tint`를 옮기는 것이라, 전이가 면 위에서 합성됩니다([상태와 피드백](../atoms/states.md#tint와-색-profile)).

각 variant의 글자는 자기 면 위에서(`fill`로 면을 고르는 variant는 세 지면 위에서) 두 테마 모두 4.5:1 이상이고, hover tint를 얹어도 같습니다. 예외는 [Accent](#accent)에 적은 둘뿐입니다.

[contract:foundations.color.variant-solid]: #
`solid`의 `wash` 글자는 `solid` 면 위에서 4.5:1 이상입니다. 예외는 light `warning`의 solid 하나입니다.

[contract:foundations.color.variant-soft]: #
`soft`의 `ink` 글자는 `soft` 면 위에서 4.5:1 이상입니다.

[contract:foundations.color.variant-framed]: #
`framed`는 `soft` 면을 `border.base` 선 한 줄이 두른 것이고, 글자는 `soft`처럼 `ink`라 그 면 위에서 4.5:1 이상입니다. 고른 항목과, 입력칸처럼 보여야 하는 버튼에 씁니다. 다크에서는 선이 면과 같은 회색이라 면만 보입니다.

[contract:foundations.color.variant-hairline]: #
`hairline`의 글자는 세 지면 어디서나 4.5:1 이상입니다. hover는 tint가 아니라 경계라 글자 대비는 그대로입니다.

[contract:foundations.color.variant-dashed]: #
`dashed`의 `subtle` 글자는 세 지면 어디서나 4.5:1 이상입니다. hover는 `hairline`처럼 경계라 글자 대비는 그대로입니다.

[contract:foundations.color.variant-ghost]: #
`ghost`의 `ink` 글자는 세 지면 어디서나 4.5:1 이상이고, hover tint를 지면에 얹어도 같습니다.

[contract:foundations.color.variant-muted]: #
`muted`의 `subtle` 글자는 세 지면 어디서나 4.5:1 이상이고, hover tint를 얹어도 같습니다. 예외는 다크 `error`의 raised 위 hover 하나입니다.

[contract:foundations.color.accent-variants-readable]: #
실제 Button 25개(5 accent × 5 variant)로도 같습니다. 계산된 글자색이 계산된 면(투명한 면이면 지면) 위에서 4.5:1 이상이고, hover tint를 합성한 뒤에도 같으며(예외는 light `warning` solid뿐), 같은 accent의 solid 면은 soft 면과 다르고, 어느 Button도 그림자를 드리우지 않습니다.

[contract:foundations.color.profile-fields]: #
profile은 `accentProfile(accent, variant)`가 `{ face, ink, border, hover, selected? }`로 돌려줍니다. `hover`는 `{ tint }`와 `{ border }` 중 하나뿐이라 variant마다 hover 표현이 정확히 하나이고, `selected`는 `SELECTABLE_VARIANTS`에만 있습니다. 같은 파일이 입력 상자(`outlinedControlProfile`: 면·잉크·경계·hover 경계·status별 경계), 중립 항목(`itemProfile`), 선택 표식(`markProfile`, OS가 색을 정하는 모드의 `markForcedProfile`)의 색도 데이터로 정합니다.

[contract:foundations.color.accent-class-map]: #
`paintClass({ accent: "error", variant: "solid" })`는 `styles/color.css.ts`의 `accentVariantClass.error.solid`에 든 class를 고릅니다. 그 지도는 `ACCENTS × VARIANTS` 배열을 걸어 만들므로 조합이 빠지거나 어긋날 수 없고, 어휘 밖의 이름은 타입에서 걸립니다. class의 이름은 빌드가 짓습니다. 전역으로 약속된 이름이 없으니 앱은 이름을 문자열로 붙들지 않고 컴포넌트 prop으로 고릅니다. 면과 잉크는 색과 다른 축이라 `fillClass` · `inkClass`로 따로 갑니다. 글자와 아이콘의 `ink`는 `INKS`, 곧 Color의 `ink.*` 이름(`primary` · `secondary` · `tertiary`)과 상태 이름과 `inherit`입니다. hover는 `hoverable`을 준 컴포넌트에만 걸려, Badge처럼 누를 수 없는 표식에는 번지지 않습니다. 상태별 우선순위는 [상태와 피드백](../atoms/states.md)에 있습니다.

## 색을 바꿀 때

1. `palette.ts`에서 OKLCH 기준점이나 alpha 단계를 고칩니다.
2. Playground Color의 Palette 행렬에서 accent 단계를 확인하고, neutral 0·875와 alpha 단계는 역할 카드에서 봅니다. 칩에 포인터를 올리면 HEX가 보입니다. OKLCH와 gamut은 palette 테스트가 지킵니다. 앱 테마를 바꿔도 ramp가 같아야 합니다.
3. 어떤 역할이 다른 단계를 써야 하면 `colors.ts`의 `COLOR_SELECTION`에서 그 역할의 경로만 고칩니다. 새 역할은 선택표에 leaf를 더하고 Playground Color의 `ROLE_NOTES`에 설명을 답니다. 설명이 빠지면 타입 검사가 막습니다.
4. 컴포넌트에서는 의미 역할만 쓰고, light·dark 양쪽에서 확인합니다.

지켜야 할 불변식은 하나입니다. 모든 의미 역할은 생성된 Palette Token과 같고, 화면에 그려지는 모든 색은 의미 역할을 거쳐 들어옵니다.
