# Overview

paper-ui는 복잡한 웹앱을 위한 디자인 시스템입니다. 순백과 검정이 골격이고, 색은 의미가 있을 때만 작게 얹습니다. Atlassian의 밀도, shadcn의 절제된 뉴트럴, ChatGPT의 조용함, SwiftUI의 단정한 마감을 한 결로 묶었습니다.

시스템은 다섯 계층으로 쌓입니다. **Foundations**가 화면의 모든 값을 정하고, **Primitives**가 그 값으로 바탕(1차)과 Box에 능력 하나를 더한 조각(2차)을 만들고, **Atoms**가 그 위에서 한 가지 역할을 하는 컨트롤이 되고, **Molecules**가 Atom 몇 개를 엮은 작은 조합이 되고, **Components**가 여럿이 함께 서야 뜻이 있는 완성 부품이 됩니다. 문서와 Playground가 같은 순서로 나뉩니다.

```text
Foundations   Color → Typography → Shape → Layout → Motion
     ↓
Primitives    1차 Element · Content · A11y
              2차 Paint · Press · Select · Float
                  Drag · Focus · Field · Layout
     ↓
Atoms         Button · Field · Select · Checkbox · Badge …
     ↓
Molecules     Notice · EmptyState · Stat · DescriptionList …
     ↓
Components    Sidebar · Table · Panel · Dialog · DatePicker …
```

## 지도

<!-- generated:docs-map -->
<!-- 이 블록은 생성됩니다 — pnpm docs:sync -->
- **시작하기** — [원칙](get-started/philosophy.md) · [설치](get-started/install.md) · [Theming](get-started/theming.md) · [접근성](get-started/accessibility.md) · [이전 안내](get-started/migrating.md)
- **가이드** — [부품 고르기](guides/choosing.md) · [폼](guides/forms.md) · [앱 골격](guides/app-layout.md) · [데이터 표](guides/data-tables.md)
- **Foundations** — [Overview](foundations/README.md) · [Color](foundations/color.md) · [Typography](foundations/typography.md) · [Shape](foundations/shape.md) · [Layout](foundations/layout.md) · [Motion](foundations/motion.md)
- **Primitives** — [Overview](primitives/README.md) · 1차 [Element](primitives/element.md) · [Content](primitives/content.md) · [A11y](primitives/a11y.md) · 2차 [Paint](primitives/paint.md) · [Control](primitives/control.md) · [Press](primitives/press.md) · [Select](primitives/select.md) · [Float](primitives/float.md) · [Drag](primitives/drag.md) · [Focus](primitives/focus.md) · [Field](primitives/field.md) · [Layout](primitives/layout.md)
- **Atoms** — [Overview](atoms/README.md) · [States](atoms/states.md)
- **Molecules** — [Overview](molecules/README.md) · [Notice](molecules/notice.md) · [EmptyState](molecules/empty-state.md) · [Stat](molecules/stat.md) · [DescriptionList](molecules/description-list.md) · [PageHeader](molecules/page-header.md) · [SettingRow](molecules/setting-row.md) · [Pager](molecules/pager.md) · [Avatar](molecules/avatar.md) · [ConfirmDialog](molecules/confirm-dialog.md)
- **Components** — [Overview](components/README.md) · [Sidebar](components/sidebar.md) · [Calendar · DatePicker](components/date-picker.md) · [Table](components/table.md) · [Panel](components/panel.md) · [Dialog](components/dialog.md) · [Tabs](components/tabs.md) · [Toolbar](components/toolbar.md) · [Toast](components/toast.md)
- **Playground** — [Overview](/playground) · [Foundations](/playground/foundations/color) · [Primitives](/playground/box) · [Atoms](/playground/button) · [Molecules](/playground/notice) · [Components](/playground/sidebar)
<!-- /generated:docs-map -->

Playground의 [Overview](/playground)는 표본의 파생 색인입니다. 목록은 어휘에서 오고 캡션의 수치는 토큰에서 읽습니다. 컴포넌트 페이지의 코드는 화면에 그려진 그대로를 찍은 것입니다.

시스템을 **쓰려는** 사람은 [설치](get-started/install.md)에서 시작해 [원칙](get-started/philosophy.md)으로 이 시스템이 왜 이렇게 생겼는지를 잡습니다. 시스템을 **이해하려는** 사람은 [Foundations Overview](foundations/README.md)에서 값이 원본에서 화면까지 흐르는 방식을 따라갑니다.

## 한눈에

- **조합은 제품이 소유한다.** 패키지는 Primitive · Atom · Molecule · Component까지 제공합니다. 그 위의 화면 단위 조합은 제품 앱이 소유하고, 여러 제품에서 같은 요구가 반복되고 공통 책임이 분명해졌을 때만 공통 API로 올라옵니다.
- **검정이 일꾼.** 1차 행동도 파랑이 아니라 검정입니다. 이 시스템에는 `primaryColor`가 없습니다.
- **원본은 한 곳.** 모든 색·크기·시간은 각 시스템의 원본에 한 번만 적히고, 컴포넌트와 앱은 역할을 고릅니다.
- **직교하는 축.** 컨트롤은 의미(accent)와 시각적 무게(variant), 밀도(size)와 글자(fontSize)를 각각 다른 축으로 고릅니다.
- **규칙은 빌드가 지킨다.** 여덟 규칙과 접근성(jsx-a11y)을 문서가 아니라 eslint가 강제하고, 패키지 build와 배포 전 검사, CI가 그 검사를 매번 돌립니다.

[contract:guardrails.contracts.one-to-one]: #
문서의 계약 문장 앞에는 화면에 보이지 않는 표시(`[contract:<id>]: #`)가 있고 그 계약을 검사하는 테스트는 제목을 같은 id로 시작하므로, `pnpm test`가 둘을 1:1로 대조해 테스트 없는 계약과 문서에 없는 계약을 가리키는 테스트를 모두 실패로 잡습니다.

[contract:guardrails.testids.no-orphans]: #
앱과 e2e 하네스에 심은 `data-testid`는 테스트가 찾을 때만 남습니다. `pnpm test`의 `check-testids`가 테스트의 `getByTestId` · `[data-testid=…]`와 그 id를 적어 둔 표로 읽히지 않는 값을 모두 실패로 잡으므로, 아무도 읽지 않는 fixture는 지우거나 spec에 묶어야 합니다.

## 사이트 계약

사이트(홈 · 문서 · Playground · Demo)도 테스트가 지키는 약속을 갖습니다.

[contract:app.routes.every-route]: #
사이트가 선언한 모든 경로, 곧 페이지 목록과 문서 목록(`DOC_GROUPS`)과 Playground 사이드바가 그리는 링크는 리다이렉트 없이 열리고, 본문(`main`)에 h1을 그리며, 콘솔 오류를 내지 않고, 휴대폰 폭에서 가로로 넘치지 않습니다. 다크 테마에서는 대표 경로로 같은 확인을 한 번 더 합니다.

[contract:app.docs.links-resolve]: #
문서가 그리는 모든 링크는 갑니다. 문서 링크는 문서 목록에 있는 쪽으로, 앵커는 그 쪽에 실제로 있는 id로, 앱 링크는 경로를 바꾸지 않는 h1이 있는 쪽으로 닿습니다.

[contract:app.playground.foundations-render]: #
Playground의 Foundations 다섯 쪽(Color · Typography · Shape · Layout · Motion)은 각자 제목과 절을 오류 없이 그립니다.

[contract:app.playground.code-panel]: #
컴포넌트 쪽의 코드 패널은 지금 그려진 것을 그대로 찍습니다. 복사는 찍힌 코드를 클립보드에 담고, 편집한 코드는 읽을 수 있으면 컨트롤과 미리보기를 옮기며, 초기화는 컨트롤과 코드를 기본값으로 되돌립니다. select는 컴포넌트의 실제 기본값을 그 값의 항목에 붙여 말하고(`solid (default)`), 기본값이 선택지가 아니면 맨 위 한 칸이 그 낱말로 말합니다(`none (default)`). 선택지가 셋 이하인 prop은 선 두른 SegmentControl이라 Select와 같은 흰 틀로 섭니다.

[contract:app.playground.reference]: #
Atom 쪽은 코드 아래에 Props 표와 모든 조합을 둡니다. Props 표는 패키지의 `Table`로 그리고, 그 쪽이 만지는 prop마다 타입(선택지, `boolean`, 예시로 켜는 자리는 `ReactNode`)과 기본값을 적고, 다른 요소의 prop(라벨 글자)은 적지 않습니다. 모든 조합은 항목이 고른 두 축의 모든 값을 맞세운 표와 한 축씩 움직인 줄을 첫 화면의 상태에서 미리보기와 같은 배경 위에 그리고, 기본값은 그 값의 이름에 `(default)`로 붙습니다. 조합의 컴포넌트는 그림이라 포커스와 포인터를 받지 않고(`inert`) 보조기기에도 읽히지 않으며, 표가 열보다 넓으면 그 안에서 스크롤합니다. Primitive 쪽에는 둘 다 없습니다.

[contract:app.playground.overview-boards]: #
Playground Overview는 크기가 있는 Atom마다 한 판을 둡니다. 판의 왼쪽은 그 Atom의 한 축(대개 variant, 표식은 꺼짐 · 켜짐)의 모든 값을 다섯 크기에 맞세운 표이고, 오른쪽은 그 표를 그릴 상태와 나머지 prop입니다. 그림은 그 Atom 쪽의 subject(registry)라 쪽에서 보는 것과 같고, prop이 바뀌면 따라옵니다. 상태는 기본 · hover · 눌림 · 포커스 · 꺼짐 가운데 그 Atom에 있는 것만 고릅니다 — 표식에는 hover가 없고, Badge와 Spinner에는 상태가 없습니다. hover · 눌림 · 포커스는 [상태 미리보기](atoms/states.md#상태-어휘)로, 꺼짐은 `disabled`로 그리며, 눌림은 포인터가 누를 때처럼 hover를 함께 그리고, SegmentControl은 hover를 고르지 않은 칸에, 포커스를 고른 칸에만 그립니다. 모든 상태를 펼치면 같은 표가 상태마다 되풀이됩니다. 그림은 살아 있어 포인터와 키보드가 닿고 표식은 켜고 꺼지며, 컨트롤마다 판 · 값 · 크기로 된 이름이 있습니다. 표가 판보다 넓으면 그 안에서 스크롤하고, 다섯 크기를 나란히 세우기에 넓은 Atom(SegmentControl)은 크기를 세로로 세웁니다.

[contract:app.home.motion]: #
홈은 한 번의 스크롤로 보는 다섯 장면입니다. 첫 장면은 머리말 · 제목 두 줄 · 문단 · 행동을 `reveal.load`로 한 걸음씩 차례로 들이고, 마지막에 제목 둘째 줄의 단어 사이가 벌어지며 슬롯이 열립니다. 슬롯의 Switch는 페이지 테마를 바꿉니다. 그 아래 실제 컴포넌트의 벽은 네 열이 서로 엇갈려 흐르고, 큰 문장은 화면 가운데로 올라올수록 한 줄씩 본문 잉크로 켜지며, 위에서 비추는 빛 아래 Arcfield 데모(`/demo/arcfield`) 자체가 페이지와 같은 테마로 떠오릅니다 — 그린 화면이 아니라 데모를 띄운 frame이고, 페이지의 스크롤이 걸리지 않게 inert입니다. 스크롤 연출은 view timeline이라 JS가 없고, 움직임을 줄인 환경과 view timeline이 없는 브라우저에서는 모든 장면이 처음부터 제자리에 섭니다.

[contract:app.shell.wide-frame]: #
사이드바가 있는 쪽(문서 · Playground)은 frame의 상한(`container.content`) 없이 화면 폭을 쓰고, 좌우 여백은 `gap.2xl`입니다. 헤더도 같은 폭이라 브랜드와 사이드바가 한 축에 섭니다. 문서의 글과 표와 코드도 Playground처럼 그 열을 끝까지 채우고, 열보다 넓은 표는 제 안에서 스크롤합니다. 그 밖의 쪽(홈)은 `container.content` 안에 섭니다.

[contract:app.shell.changes-badges]: #
사이드바의 링크와 쪽 머리는 체크포인트(git 태그 `checkpoint/2026-11-24`) 이후로 바뀐 쪽에 배지를 답니다. 그 시점에 없던 쪽은 `NEW`, 있던 쪽에서 그 쪽이 가진 파일이 바뀌었으면 `MOD`입니다. 배지는 `pnpm changes:sync`가 작업 트리를 태그와 견주어 쓰는 `app/src/site/changes.json`에서 오고(커밋하지 않은 작업도 셉니다), 스크린 리더에는 배지 글자 대신 숨은 낱말("새로 생김" · "바뀜")이 읽힙니다. 접힌 그룹은 제목 옆에 바뀐 쪽의 수를 보이고, 바뀐 것이 하나라도 있으면 헤더에 `/changes`(변경 사항) 링크가 생깁니다. 그 쪽은 체크포인트, NEW 다음 MOD 순의 Docs와 Playground 목록, 어느 쪽에도 속하지 않는 파일, 체크포인트 이후의 커밋 제목을 보이고, 바뀐 것이 없으면 그렇다고 말합니다.

### 검색

[contract:app.shell.search]: #
Cmd/Ctrl+K나 헤더의 검색 버튼은 Playground · Foundations 역할 · 문서를 찾는 검색창을 엽니다(글자를 치는 중이 아닐 때는 `/`도 엽니다). 이름이나 별칭(`modal` → Dialog, `토글` → Switch)을 치면 맞는 항목이 Playground · 문서 · Foundations 역할로 묶여 나오고, Enter는 그 쪽으로 가며, Escape는 닫고 연 요소로 포커스를 돌려줍니다. 목록은 `PLAYGROUND_NAV` · 레지스트리 · `DOC_GROUPS` · Color 역할에서 만들어지므로 새 부품은 따로 적지 않아도 찾힙니다. 별칭은 있는 이름만 가리킵니다.

### Playground 쪽의 미리보기

[contract:app.playground.share-state]: #
컴포넌트 쪽은 컨트롤과 미리보기 옵션을 주소에 담습니다. 기본값과 다른 컨트롤만 `?c=variant:soft,shadow:1`처럼 적히고(글자는 URI 인코딩), 미리보기 배경 등 옵션은 `bg` · `theme` · `w` · `dir`로 따로 적힙니다. 그 주소를 열면 같은 미리보기가 나오고, 모르는 키나 선택지에 없는 값은 무시하며, 읽은 값은 코드 패널이 읽는 것과 같은 정규화를 거쳐 코드 패널이 만들 수 없는 상태가 되지 못합니다. 바뀔 때는 기록을 쌓지 않고 주소를 덮어쓰며, 언어는 담지 않아 링크는 여는 사람의 언어로 열립니다. 링크 복사는 그 주소를 클립보드에 담습니다. 미리보기 배경은 이 페이지에서 직접 고르거나 링크가 담고 있을 때만 주소에 적히고, 저장해 둔 배경 선호는 주소에 새지 않습니다. 초기화는 주소의 옵션을 비우고 배경도 기본으로 되돌리지만, 저장해 둔 배경 선호는 건드리지 않습니다.

[contract:app.playground.code-imports]: #
코드 블록의 "가져오기 포함"을 켜면 복사가 패키지 import 줄을 찍힌 코드 위에 얹어 클립보드에 담고, 쪽이 스스로 선언한 이름(`parts`)은 import하지 않습니다. 켜지 않은 것이 기본이라 복사는 찍힌 코드만 담습니다. 이 선택은 이 브라우저에 남고, 화면의 코드와 편집기는 늘 JSX 그대로입니다.

[contract:app.playground.preview-environment]: #
미리보기는 자기만의 방향(LTR · RTL)과 고정 폭(가득 · 390 · 768)과 테마(페이지 · 라이트 · 다크)를 가질 수 있고, 이것은 미리보기만 바꿉니다. 페이지의 테마와 방향은 그대로입니다. 폭은 미리보기 칸에 `max-width`와 `container-type: inline-size`를 걸어 컨테이너에 반응하는 부품이 그 폭을 따르고, 고정 폭일 때만 칸에 `border.base` 테가 그려집니다. 기본값에서는 아무것도 바뀌지 않습니다. 테마는 Surface의 `theme`으로 걸리므로 미리보기 안쪽과 거기서 열리는 Floating이 그 모드를 따르지만, 바깥 층에 그려지는 부품은 방향과 테마를 페이지에서 받고, 방향이나 테마를 바꾸면 이 사실이 도구 막대 옆에 글로 적힙니다.

[contract:app.playground.compare]: #
고정은 지금의 구성을 현재 미리보기 옆에 둡니다. 고정한 것이 왼쪽, 현재가 오른쪽이고(휴대폰 폭에서는 위아래), 각 칸 아래에 달라진 prop이 `variant: soft → outline`처럼 이름으로 적히며, 테마도 다르면 함께 적습니다. 고정은 하나뿐이고, 맞바꾸기는 고정한 구성과 현재 구성을 서로 바꾸며, 고정 해제는 미리보기를 하나로 되돌립니다. 고정한 칸은 그림일 뿐이라 포인터와 키보드가 닿지 않습니다. 코드 블록은 늘 현재의 것이고 고정은 주소에 담기지 않으며, 언어를 바꾸면 페이지가 다시 열려 고정이 풀립니다.

### Playground 쪽의 상태와 접근성

[contract:app.playground.states-strip]: #
크기가 있는 Atom의 쪽은 모든 조합 아래에 지금의 구성을 그 Atom이 가진 상태마다 그려 보입니다. 상태 목록은 Overview 판과 같고(표식에는 hover가 없고, Badge · Progress · Spinner에는 줄 자체가 없습니다), 칸마다 기본 · hover · 눌림 · 포커스 · 꺼짐 가운데 하나의 이름이 붙으며, 그림이라 아무것도 닿지 않습니다(`inert`, 보조기기에도 읽히지 않음). 상태는 Overview와 같은 [상태 미리보기](atoms/states.md#상태-어휘)로 그리고 컨트롤을 바꾸면 따라옵니다.

[contract:app.playground.a11y-panel]: #
컴포넌트 쪽의 아래에는 접혀 있는 "키보드와 역할" 패널이 있어, 열면 지금 그려진 미리보기의 역할 · 이름 · aria 속성 · Tab 멈춤을 표로, 그 역할들이 받는 키를 둘째 표로 적습니다. 이름은 `aria-labelledby` · `aria-label` · label · 글자 순으로 읽은 근사치이고, `inert` · `aria-hidden` · `hidden`인 것과 미리보기 밖 층은 적지 않으며, 미리보기가 바뀌면 표도 따라옵니다. 키는 역할에서 오되 항목이 `keys`로 자기 키를 적으면 그쪽이 이깁니다. 패널은 그려진 것을 설명할 뿐 아무것도 바꾸지 않습니다.
