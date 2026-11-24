# 접근성

이 페이지는 paper-ui가 접근성에 대해 무엇을 약속하고, 무엇을 제품에 남기며, 그 약속을 어디서 확인하는지를 한곳에 모아 둔 색인입니다. 새로운 약속을 더하는 곳이 아닙니다. 모든 행은 그 약속을 소유한 페이지의 계약 문장을 가리키고, 계약은 제목이 계약 id로 시작하는 테스트가 지킵니다.

이 저장소는 WCAG 같은 적합성 등급을 주장하지 않습니다. 약속은 아래 수치와 계약이 전부입니다. 글자는 4.5:1, 컨트롤과 그 상태를 알리는 표식은 3:1이고, 예외는 목록에 이름이 있습니다([대비 계약](../foundations/color.md#대비-계약)).

## 패키지가 맡는 것과 제품이 맡는 것

패키지는 부품 안에서 닫히는 것을 맡습니다. 부품이 가진 role과 `aria-*`의 연결, 키보드 이동과 포커스 가두기와 되돌리기, 포커스 링, 대비, `prefers-reduced-motion` · `prefers-contrast` · `forced-colors`에서의 모습입니다. 부품이 이름 없이는 쓸 수 없는 자리는 타입이 이름을 요구합니다.

제품은 부품 밖의 것을 맡습니다. 부품에 줄 이름의 내용, 오류 문구의 말씨, 페이지 제목과 landmark, 경로가 바뀐 뒤 포커스를 어디에 두는지, 부품을 어떤 순서로 늘어놓는지는 패키지가 알 수 없습니다. 부품이 스스로 말하는 문구(지우기, 로딩 같은 것)는 `locale`과 `messages`가 정하고, 제품의 문장은 패키지가 대신 써 주지 않습니다. 패키지는 문장이 놓일 자리와 읽히는 길만 줍니다.

## 키보드

각 행은 그 부품의 문서에 적힌 키만 담습니다. 문서가 키를 적지 않은 부품은 이 표에 없습니다.

| 부품 | 키 | 일어나는 일 | 계약 |
|---|---|---|---|
| Sidebar(서랍) | Escape | 서랍이 닫힙니다(`onOpenChange(false)`). 서랍이 열려 있는 동안 포커스는 서랍 안에 갇히고, 닫으면 서랍을 연 요소로 돌아갑니다 | [Sidebar](../components/sidebar.md) |
| Dialog | Escape | 모달이 닫히고 포커스가 연 요소로 돌아갑니다. `keyboardDismissDisabled`를 주면 Escape로 닫지 않습니다. 처음 포커스는 `initialFocusRef`가 없으면 안의 첫 탭 정지가 받습니다 | [Dialog](../components/dialog.md#닫기와-처음-포커스) · [Floating](../primitives/float.md#floating) |
| Select | ↓ ↑ Enter Space · Home End · PageDown PageUp · 글자 | 닫혀 있으면 목록을 엽니다. 열려 있으면 가리키는 항목을 한 칸씩, 양 끝으로, 열 칸씩 옮기고 글자는 그 글자로 시작하는 항목을 가리킵니다. Enter · Space · Alt+↑는 가리키는 항목을 고르고 닫으며, Escape는 고르지 않고 닫고, Tab은 고르지 않고 닫은 뒤 포커스를 넘깁니다 | [Atoms](../atoms/README.md#ref와-스타일-대상) |
| SegmentControl | Tab · 방향키 | Tab 정지는 고른 칸 하나이고 방향키가 고르는 칸을 옮깁니다. 고른 칸을 다시 눌러도 선택이 비지 않습니다 | [Atoms](../atoms/README.md#ref와-스타일-대상) |
| RovingFocus | Tab · 방향키 · Home End | 그룹에 Tab 정지가 하나이고 방향키가 실제 포커스를 옮기며, Home · End는 첫 · 마지막 활성 항목으로 갑니다. Tab은 그룹을 떠납니다 | [Focus](../primitives/focus.md#그룹-focus-탐색) |
| Tabs | ← → · Home End · Enter Space | 줄은 Tab 정지가 하나입니다. 화살표가 이전 · 다음 탭으로, Home · End가 처음 · 마지막 탭으로 포커스를 옮기고 `disabled` 탭은 건너뜁니다. 자동 활성화에서는 포커스가 닿는 순간 선택되고, `manual`에서는 Enter · Space가 선택합니다 | [Tabs](../components/tabs.md#키보드) · [선택](../components/tabs.md#선택) |
| Toolbar | Tab · 방향키 · Home End | 줄은 Tab 정지가 하나입니다. 가로일 때 왼쪽 · 오른쪽, 세로일 때 위 · 아래 방향키가 포커스를 옮기고 Home · End는 처음과 끝으로 갑니다. 끝에서 돌지 않고 멈추며 비활성 버튼은 건너뜁니다 | [Toolbar](../components/toolbar.md#탐색) |
| Calendar | 방향키 · PageUp PageDown · Home End · Enter Space | 날 하나만 탭 정지입니다. 방향키가 하루 · 한 주씩, PageUp · PageDown이 한 달씩(Shift를 더하면 한 해씩), Home · End가 그 달의 첫날과 끝날로 옮기고 Enter · Space가 고릅니다 | [Calendar](../components/date-picker.md#키보드와-locale) |
| DatePicker · DateRangePicker | Escape | 값을 바꾸지 않고 팝업을 닫습니다. 날을 고르면 팝업이 닫히고 포커스가 단추로 돌아옵니다 | [DatePicker](../components/date-picker.md#datepicker) · [기간](../components/date-picker.md#기간) |
| Table(넘칠 때) | 방향키 | 표가 상자보다 넓거나 `maxHeight`보다 길 때만 스크롤 상자가 탭 정지가 되어 방향키로 움직입니다. 넘치지 않으면 탭 정지가 아닙니다 | [Table](../components/table.md#줄임과-좁은-화면) |
| Pager | Tab · Enter Space | 컨트롤을 Tab으로 차례로 지나고 Enter(링크는 Enter, 버튼은 Enter · Space)로 누릅니다. 방향키로 움직이는 줄이 아니라 평범한 탭 순서이고, `disabled`인 끝은 순서에서 빠집니다 | [Pager](../molecules/pager.md#접근성) |
| Toast | Escape · Tab | 포커스가 알림 안에 있을 때 Escape는 그 알림을 닫고 다른 키는 닫지 않습니다. 닫기 버튼과 `action` 버튼은 일반 Tab 순서에 들지만 줄이 문서 맨 끝에 있어 Tab을 여러 번 눌러야 닿습니다. 알림이 닫히면 포커스는 그 알림으로 오기 전의 요소가 돌려받습니다 | [Toast](../components/toast.md#멈춤과-닫기) |
| ConfirmDialog | Enter Space · Escape | 처음 포커스는 `default`에서 확인 버튼에, `danger`에서 취소 버튼에 놓여 되돌릴 수 없는 일이 Enter 한 번으로 실행되지 않습니다. 두 버튼은 평범한 컨트롤이라 Enter · Space로 눌리고, 닫히면 포커스가 `trigger`로 돌아갑니다. 기다리는 중에는 Escape와 바깥 누르기로 닫히지 않습니다. 나머지 Escape와 포커스 가두기는 Dialog의 행이 말합니다 | [ConfirmDialog](../molecules/confirm-dialog.md#tone과-포커스) · [기다림](../molecules/confirm-dialog.md#기다림과-실패) |
| SettingRow | Tab | 컨트롤마다 Tab 정지가 하나이고 줄 자체는 포커스를 받지 않습니다 | [SettingRow](../molecules/setting-row.md#접근성) |
| PageHeader | Tab | 자기 키는 없습니다. 키보드 동작은 `back`과 `actions`에 든 컨트롤의 것입니다 | [PageHeader](../molecules/page-header.md#접근성) |

Avatar · Stat · DescriptionList에는 키보드로 닿는 곳이 없어서 표에 행이 없습니다([Avatar](../molecules/avatar.md#접근성) · [Stat](../molecules/stat.md#접근성) · [DescriptionList](../molecules/description-list.md#접근성)). DescriptionList 값 안에 넣은 링크나 버튼은 평범한 컨트롤이라 탭 순서에 듭니다. EmptyState는 role도 live 영역도 갖지 않고, 안의 `action`은 평범한 `Button`입니다([EmptyState](../molecules/empty-state.md#접근성)).

여러 키가 한 부품에서 같은 일을 하는 자리는 한 행으로 묶었습니다. RTL 문서에서는 가로 방향키가 거울처럼 바뀝니다([Focus](../primitives/focus.md#그룹-focus-탐색)).

## 이름

이름이 없으면 보조 기술이 부품의 목적을 알 수 없는 자리는 타입이 이름을 필수로 요구합니다. 타입이 막는 것이고 실행 중에 던지지는 않으므로, 타입 검사를 건너뛴 JavaScript에서는 빠질 수 있습니다.

| 부품 | 이름의 자리 | 막는 방식 | 계약 |
|---|---|---|---|
| IconButton | `aria-label` 또는 `aria-labelledby` | 둘 중 하나가 필수(타입). 이름 없이 마운트되면 개발 중에 오류를 냅니다 | [Atoms](../atoms/README.md#button--iconbutton--spinner--link) |
| Progress | `aria-label` 또는 `aria-labelledby` | 둘 중 하나가 필수(타입). 곁에 보이는 글이 있으면 그 글을 가리키거나 같은 글을 줍니다. 이름 없이 마운트되면 개발 중에 오류를 냅니다 | [Progress](../atoms/README.md#progress) |
| Sidebar | `label` | 필수 prop(타입). `<nav>`의 이름이 됩니다 | [Sidebar](../components/sidebar.md) |
| Sidebar.Group | 제목 | 접을 수 있는 Group이 제목 없이 쓰이면 개발 중에 오류를 냅니다 | [Sidebar](../components/sidebar.md) |
| Dialog | `title` | 필수 prop(타입). 모달의 이름(`aria-labelledby`)이 됩니다 | [Dialog](../components/dialog.md#이름) |
| Tabs.List | `aria-label` 또는 `aria-labelledby` | 둘 중 하나가 필수(타입) | [Tabs](../components/tabs.md#역할) |
| Toolbar | `aria-label` | 필수 prop(타입). 글자 없는 `Toolbar.Button`도 `aria-label`이 필수입니다 | [Toolbar](../components/toolbar.md#탐색) |
| Spinner | `aria-label` | 혼자 서면 `role="progressbar"`와 이름을 스스로 갖습니다. 장식이면 `decorative`로 숨깁니다 | [Atoms](../atoms/README.md#button--iconbutton--spinner--link) |
| FormField | 라벨 · 설명 · 오류 | 라벨의 `htmlFor`와 입력의 `id` · `aria-describedby` · `aria-invalid`를 FormField가 잇습니다 | [Field](../primitives/field.md#입력과-설명의-관계) |
| ConfirmDialog | `title` | 필수 prop(타입). 모달의 이름이 되고 `description`이 설명이 됩니다. 두 버튼의 글은 언어 목록(`confirmConfirm` · `confirmCancel`)이 주고 `confirmLabel` · `cancelLabel`로 바꿉니다 | [ConfirmDialog](../molecules/confirm-dialog.md#글) · [Dialog](../components/dialog.md#이름) |
| Pager | `label` · `previousLabel` · `nextLabel` · `pageLabel` | 모두 기본 문구가 있어 따로 주지 않아도 이름이 있습니다(`pagerLabel` · `pagerPrevious` · `pagerNext` · `pagerPage`). 쪽 번호 버튼은 "3쪽"처럼 쪽 이름이 붙고 줄임표는 `aria-hidden`입니다 | [Pager](../molecules/pager.md#접근성) |
| Avatar | `name` | 필수 prop(타입). 혼자 서면 `role="img"`이고 이름이 `name`입니다. 이름이 곁에 적혀 있으면 `decorative`로 숨깁니다. 그룹의 넘침 칩은 `avatarMore`(또는 `moreLabel`)가 이름을 말합니다 | [Avatar](../molecules/avatar.md#접근성) |
| Toast | `label` · `dismissLabel` | 기본 문구가 있습니다. 알림 줄은 알림이 있는 동안만 `role="region"`이고 이름은 `toastRegion`, 닫기 버튼의 이름은 `toastDismiss`입니다 | [Toast](../components/toast.md#줄) · [닫기](../components/toast.md#멈춤과-닫기) |
| EmptyState | 제목 | role도 live 영역도 없습니다. 제목은 기본 `p`이고, 제목 단계가 필요하면 `titleAs`로 `h2`~`h6`을 고릅니다. 그림은 숨깁니다 | [EmptyState](../molecules/empty-state.md#접근성) |
| Stat | 이름(`dt`) | 이름이 `dt`, 값이 `dd`인 한 쌍이라 "12.4 MB/s, +3% from last week"처럼 한 번에 읽힙니다 | [Stat](../molecules/stat.md#접근성) |
| DescriptionList | 이름(`dt`) | `dl` 안의 `div`로 묶은 `dt`와 `dd`입니다. 줄 사이의 선은 접근성 트리에 나타나지 않습니다 | [DescriptionList](../molecules/description-list.md#접근성) |
| PageHeader | 제목 | 제목 요소는 정확히 하나이고 `titleAs`가 정합니다. 시각 크기는 `level`이 따로 정합니다 | [PageHeader](../molecules/page-header.md#접근성) |
| SettingRow | `label` | 이름은 native `label`(`htmlFor`)이라 컨트롤의 이름이 됩니다. `SegmentControl`은 이 연결을 읽지 않으므로 자기 `aria-label`을 줍니다 | [SettingRow](../molecules/setting-row.md#접근성) |

Notice는 이름이 아니라 전달을 맡습니다. 중립이 아닌 Notice는 본문 앞에 tone 낱말을 보이지 않는 글로 두어 색만으로 뜻이 전해지지 않게 하고, `error`는 `alert`, `info` · `success` · `warning`은 `status` role을 가집니다([Notice](../molecules/notice.md#접근성)).

## 보이는 것

**포커스.** 포커스 링은 패키지 전체가 하나의 스타일을 씁니다. 키보드로 닿았을 때만 그려지고 포인터로 포커스한 요소에는 없으며, 링은 요소 자신의 곡률을 따릅니다([Focus와 transition](../atoms/states.md#focus와-transition) · [A11y](../primitives/a11y.md#focus와-숨긴-콘텐츠)).

**대비.** 글자는 4.5:1이고 컨트롤과 상태 표식은 3:1입니다. 명시된 예외가 있습니다. 입력과 꺼진 선택 표식의 경계, 옅은 selected 면, 꺼진 Switch의 손잡이는 3:1에 못 미치고, 라벨 · 포커스 링 · `aria-*` 상태가 그 자리를 보완합니다([대비 계약](../foundations/color.md#대비-계약)).

**tertiary 글자.** 라이트의 `ink.tertiary`는 흰 면에서 3.1:1입니다. 이것은 결정입니다. 읽지 않고 지나가도 화면을 쓰는 데 지장이 없는 글자만 일부러 물러나게 한 것이고, `prefers-contrast: more`에서는 neutral 700으로 올라 4.5:1을 넘습니다. 그래서 라벨이나 값처럼 읽어야 쓸 수 있는 글자에는 쓰지 않습니다([대비 계약](../foundations/color.md#대비-계약) · [대비 모드](../foundations/color.md#대비-모드)).

**대비 모드와 강제 색상.** `prefers-contrast: more`에서는 경계가 모든 면 위에서 3:1 이상이 되고 선택된 항목이 `ink.primary` 안쪽 선을 얻습니다. `forced-colors: active`에서는 대부분의 요소를 OS에 맡기고, 상태가 배경에만 기대는 자리만 시스템 색으로 직접 그립니다([Forced colors](../foundations/color.md#forced-colors) · [States](../atoms/states.md#대비--forced-colors--prefers-contrast--target)).

**크기.** 컨트롤 높이는 xs 32 · sm 36 · md 40 · lg 44 · xl 48이고, 누를 수 있는 최소 크기는 24px입니다. 보이는 크기가 24px보다 작은 표식은 보이지 않는 hit area를 넓혀 24px를 채웁니다. coarse pointer에서 컨트롤을 더 키우지 않는 것이 계약이므로, 32px 컨트롤이 손가락에 맞는 크기라고 약속하지 않습니다. 손으로 누르는 화면의 크기와 행 단위 hit area는 제품이 정합니다([Control](../foundations/shape.md#control) · [Target](../foundations/shape.md#target)).

## 움직임

`prefers-reduced-motion: reduce`에서는 모든 transition과 유한한 animation이 즉시 끝나고, `reveal`은 아예 재생되지 않습니다. 반복(`loop.spin`)은 멈추지 않고 맥박(opacity 1 → 0.25 → 1)으로 바뀌어 기다리는 중임을 알립니다([Reduced motion](../foundations/motion.md#reduced-motion)). 줄지 않는 움직임이 하나 있습니다. Sidebar 서랍이 미끄러져 나오는 이동은 Motion의 `state` 역할이라 줄인 모션에서도 남습니다([Sidebar](../components/sidebar.md)).

## 알림

화면에 지켜볼 요소가 있으면 `LiveRegion`을, 없으면 `announce()`를 고릅니다. `LiveRegion`은 처음부터 마운트해 두고 내용만 바꿉니다. 내용과 함께 새로 끼워 넣은 live region은 보조 기술이 읽지 않을 수 있기 때문입니다. `announce(message, { politeness?, timeout? })`는 화면에 요소를 남기지 않고 한 번 알립니다([A11y](../primitives/a11y.md#상태-변화-알리기)).

## 빌드가 막는 것

패키지의 소스와 이 저장소의 앱 · 데모 소스는 `eslint-plugin-jsx-a11y`의 recommended 규칙으로 검사됩니다. 유효하지 않은 role · aria, 대체 텍스트 누락, 양수 `tabindex` 같은 정적인 문제를 잡습니다. `as` prop을 실제 요소로 읽도록 설정되어 있고, `label-has-associated-control`은 Checkbox · Radio · Switch · Field · Select · Textarea를 컨트롤로 알아봅니다. paper-ui의 자체 규칙(`paper/*`)은 색 · 원본 · 스타일 층을 지키는 규칙이지 접근성 규칙이 아닙니다([원칙 6](philosophy.md#원칙-6-빌드가-규칙을-지킨다) · [규칙은 빌드가 지킨다](../foundations/README.md#규칙은-빌드가-지킨다)).

이 검사는 paper-ui의 소스를 보며, 이 패키지를 쓰는 제품의 코드를 검사하지 않습니다. 제품에서도 같은 검사를 원하면 제품의 lint에 같은 플러그인을 거는 일은 제품의 몫입니다. 런타임의 동작은 부품의 테스트와 제품의 검토가 지킵니다.

## 손으로 확인하기

자동 검사가 못 보는 것이 있으므로, 화면을 낼 때 한 번씩 손으로 봅니다.

1. 마우스를 놓고 Tab과 Shift+Tab만으로 모든 동작에 닿는지, 링이 늘 보이는지, 포커스가 갇히거나 사라지는 자리가 없는지 봅니다. macOS Safari는 기본 설정에서 Tab이 버튼에 닿지 않고 Option+Tab으로 닿습니다.
2. 브라우저를 200%로 확대해 내용이 잘리거나 겹치지 않는지, 가로 스크롤이 생기지 않는지 봅니다.
3. 다크 모드에서 같은 화면을 봅니다.
4. `prefers-contrast: more`를 켜고 경계와 `ink.tertiary` 글자가 짙어지는지, 선택된 항목에 안쪽 선이 생기는지 봅니다.
5. `forced-colors`(Windows 고대비)에서 선택 표식, 오류, 비활성이 시스템 색으로 구분되는지 봅니다.
6. `prefers-reduced-motion: reduce`에서 반복과 등장이 멈추고 기다리는 신호가 남는지 봅니다.

## 알려진 한계

- 라이트의 `ink.tertiary`는 흰 면 3.1:1이고, 입력과 꺼진 선택 표식의 경계는 3:1에 못 미칩니다. 둘 다 결정이고 보완 수단이 계약에 적혀 있습니다.
- 컨트롤은 coarse pointer에서 커지지 않습니다. 작은 컨트롤을 손가락용 화면에 쓰는 일은 제품이 판단합니다.
- Sidebar 서랍의 이동은 줄인 모션에서도 남습니다.
- 서버가 처음부터 그려 둔 `status` 영역은 대부분의 읽기 도구가 알리지 않습니다. 알림이 꼭 닿아야 하면 `announce()`를 함께 부릅니다([Notice](../molecules/notice.md#접근성)).
- Notice에는 닫기 버튼과 자동으로 사라지는 동작이 없습니다. 자리에 남는 안내입니다. 저절로 사라지는 알림은 [Toast](../components/toast.md)의 일입니다.
