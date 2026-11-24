# Overview

paper-ui는 복잡한 웹앱을 위한 디자인 시스템입니다. 순백과 검정이 골격이고, 색은 의미가 있을 때만 작게 얹습니다. Atlassian의 밀도, shadcn의 절제된 뉴트럴, ChatGPT의 조용함, SwiftUI의 단정한 마감을 한 결로 묶었습니다.

시스템은 다섯 계층으로 쌓입니다. **Foundations**가 화면의 모든 값을 정하고, **Primitives**가 그 값으로 바탕(1차)과 Box에 능력 하나를 더한 조각(2차)을 만들고, **Atoms**가 그 위에서 한 가지 역할을 하는 컨트롤이 되고, **Molecules**가 Atom 몇 개를 엮은 작은 조합이 되고, **Components**가 여럿이 함께 서야 뜻이 있는 완성 부품이 됩니다. 문서와 Playground가 같은 순서로 나뉩니다.

```text
Foundations   Color → Typography → Shape → Layout → Motion
     ↓
Primitives    1차 Element · Content · A11y
              2차 Paint · Control · Press · Select · Float
                  Drag · Focus · Field · Layout
     ↓
Atoms         Button · Field · Select · Checkbox · Badge …
     ↓
Molecules     Notice · EmptyState · Stat · DescriptionList …
     ↓
Components    Sidebar · Table · Panel · Dialog · DatePicker …
```

## 어디서 시작할까

찾아온 이유에 따라 읽는 순서가 다릅니다.

- **앱에 Paper를 쓰려는 사람**은 [설치](get-started/install.md)로 패키지를 들이고, [부품 고르기](guides/choosing.md)에서 필요한 부품을 찾은 뒤 [앱 골격](guides/app-layout.md)으로 화면의 뼈대를 세웁니다. 폼과 표를 만들 때는 [폼](guides/forms.md)과 [데이터 표](guides/data-tables.md)가 이어집니다.
- **시스템을 이해하려는 사람**은 [원칙](get-started/philosophy.md)에서 이 시스템이 왜 이렇게 생겼는지를 잡고, [Foundations Overview](foundations/README.md)에서 값이 원본에서 화면까지 흐르는 방식을 따라갑니다.
- **Paper 자체를 고치려는 사람**은 테스트가 지키는 약속을 [사이트 계약](project/site-contracts.md)에서 읽고, 고친 뒤에 돌릴 검사는 [설치의 검증](get-started/install.md#검증)에서 봅니다.

## 지도

<!-- generated:docs-map -->
<!-- 이 블록은 생성됩니다 — pnpm docs:sync -->
- **시작하기** — [원칙](get-started/philosophy.md) · [설치](get-started/install.md) · [Theming](get-started/theming.md) · [접근성](get-started/accessibility.md) · [이전 안내](get-started/migrating.md)
- **가이드** — [부품 고르기](guides/choosing.md) · [폼](guides/forms.md) · [앱 골격](guides/app-layout.md) · [데이터 표](guides/data-tables.md)
- **Foundations** — [Overview](foundations/README.md) · [Color](foundations/color.md) · [Typography](foundations/typography.md) · [Shape](foundations/shape.md) · [Layout](foundations/layout.md) · [Motion](foundations/motion.md)
- **Primitives** — [Overview](primitives/README.md) · 1차 [Element](primitives/element.md) · [Content](primitives/content.md) · [A11y](primitives/a11y.md) · 2차 [Paint](primitives/paint.md) · [Control](primitives/control.md) · [Press](primitives/press.md) · [Select](primitives/select.md) · [Float](primitives/float.md) · [Drag](primitives/drag.md) · [Focus](primitives/focus.md) · [Field](primitives/field.md) · [Layout](primitives/layout.md)
- **Atoms** — [Overview](atoms/README.md) · [States](atoms/states.md)
- **Molecules** — [Overview](molecules/README.md) · [Notice](molecules/notice.md) · [EmptyState](molecules/empty-state.md) · [Stat](molecules/stat.md) · [DescriptionList](molecules/description-list.md) · [PageHeader](molecules/page-header.md) · [SettingRow](molecules/setting-row.md) · [Pager](molecules/pager.md) · [Avatar](molecules/avatar.md) · [ConfirmDialog](molecules/confirm-dialog.md)
- **Components** — [Overview](components/README.md) · [Sidebar](components/sidebar.md) · [Calendar · DatePicker](components/date-picker.md) · [Table](components/table.md) · [Panel](components/panel.md) · [Dialog](components/dialog.md) · [Tabs](components/tabs.md) · [Toolbar](components/toolbar.md) · [Toast](components/toast.md) · [Menu](components/menu.md) · [Tooltip](components/tooltip.md)
- **프로젝트** — [사이트 계약](project/site-contracts.md)
- **Playground** — [Overview](/playground) · [Foundations](/playground/foundations/color) · [Primitives](/playground/box) · [Atoms](/playground/button) · [Molecules](/playground/notice) · [Components](/playground/sidebar)
<!-- /generated:docs-map -->

Playground의 [Overview](/playground)는 표본의 파생 색인입니다. 목록은 어휘에서 오고 캡션의 수치는 토큰에서 읽습니다. 컴포넌트 페이지의 코드는 화면에 그려진 그대로를 찍은 것입니다.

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

사이트(홈 · 문서 · Playground · Demo)가 테스트로 지키는 약속은 [사이트 계약](project/site-contracts.md)에 모여 있습니다.
