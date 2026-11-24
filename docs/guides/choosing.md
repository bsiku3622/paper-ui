# 부품 고르기

이 페이지는 만들고 싶은 것에서 출발해 부품과 그 문서 한 쪽에 닿게 합니다. Foundations나 Primitive 같은 계층 이름을 몰라도 읽을 수 있고, 계층은 맨 아래 절에서 한 번만 다룹니다. 표의 이유는 한 줄로만 적었으므로 자세한 계약은 오른쪽 문서가 갖고 있습니다.

## 필요에서 부품으로

한 줄에 하나씩 찾아가는 표입니다. 부품 이름은 모두 `@studio-baeks/paper-ui`에서 import합니다.

| 필요 | 고를 부품 | 이유 | 문서 |
| --- | --- | --- | --- |
| 켜고 끄기 | `Switch` · `Checkbox` | 켜자마자 적용되는 설정은 Switch, 제출할 때 함께 보내는 값은 Checkbox를 씁니다. 이 구분은 흔한 관례일 뿐이고 Atom 문서가 정한 규칙은 아닙니다. 둘 다 native input입니다 | [Atoms](../atoms/README.md#목록) |
| 여럿 중 하나 (적을 때) | `SegmentControl` · `Radio` | 선택지가 세 개 이하이면 Playground가 SegmentControl로 그립니다. 이 기준은 사이트가 자기 컨트롤에 쓰는 관례이고 패키지의 규칙이 아닙니다. 선택지마다 설명이 붙어 폼 안에 서면 Radio입니다 | [Atoms](../atoms/README.md#목록) |
| 여럿 중 하나 (많을 때) | `Select` | 목록을 Paper가 그리고, 폼의 값과 ref는 숨은 native select가 맡습니다 | [Atoms](../atoms/README.md#목록) |
| 한 줄 글 · 여러 줄 글 | `Field` · `Textarea` | 지우기 · 비밀번호 보기 같은 보조 동작은 Field가 갖습니다 | [Atoms](../atoms/README.md#목록) |
| 범위 안의 숫자 | `Slider` | native `input type=range`라서 끌기와 방향키를 브라우저가 맡습니다 | [Atoms](../atoms/README.md#목록) |
| 입력의 이름 · 설명 · 오류 | `FormField` | 입력 하나마다 label과 설명과 오류의 id를 이어 줍니다 | [Field](../primitives/field.md) |
| 날짜 하나 · 기간 | `DatePicker` · `DateRangePicker` | 입력 틀 모습의 단추가 달력을 엽니다. 열어 둔 달력 자체는 `Calendar` · `RangeCalendar`입니다 | [Calendar · DatePicker](../components/date-picker.md) |
| 파일 고르기 · 끌어 놓기 | `FileTrigger` · `FileDrop` | 같은 `onFiles`를 두 부품에 건네면 한 함수로 끝납니다 | [Press](../primitives/press.md#filetrigger) · [Drag](../primitives/drag.md#filedrop) |
| 끝을 모르는 진행 | `Spinner` | 얼마나 걸릴지 모를 때 씁니다. 이름은 `label`이 말하고, 주지 않으면 언어별 기본 문구입니다 | [Atoms](../atoms/README.md#button--iconbutton--spinner--link) |
| 값이 있는 진행 | `Progress` | `value`가 있으면 채워지고, 주지 않으면 막대 전체가 맥동하는 미정 진행입니다. `aria-label`이나 `aria-labelledby`로 이름이 필수입니다 | [Atoms](../atoms/README.md#progress) |
| 예·아니오로 끝나는 확인 | `ConfirmDialog` | 취소와 확인, 기다리는 동안의 잠금, 실패한 한 줄을 갖추고 있습니다. 되돌릴 수 없는 일은 `tone="danger"`로, 곧 `alertdialog`에 처음 포커스가 취소 버튼입니다 | [ConfirmDialog](../molecules/confirm-dialog.md) |
| 입력칸이 있거나 단계가 여럿인 대화상자 | `Dialog` | 선택 없이 닫히면 안 되는 확인을 직접 짜려면 `role="alertdialog"`에 `dismissable={false}`와 `keyboardDismissDisabled`를 함께 줍니다 | [Dialog](../components/dialog.md) |
| 방금 일어난 일을 알렸다 거두기 | `Toast` · `useToast` | 바닥에 쌓였다가 저절로 사라지고, 뜨는 순간 한 번 읽힙니다. 되돌리기 같은 행동 하나를 붙일 수 있습니다 | [Toast](../components/toast.md) |
| 흐름을 멈추지 않는 안내 | `Notice` | 화면이나 패널 전체에 대한 한 문장으로 자리에 남습니다. 입력칸 하나의 오류는 `FormField`의 `error`이고, 저절로 사라지는 알림은 Toast입니다 | [Notice](../molecules/notice.md) |
| 상태를 한 낱말로 | `Badge` | 문장이 필요하면 Notice입니다 | [Atoms](../atoms/README.md#목록) |
| 비어 있는 목록 · 패널 · 화면 | `EmptyState` | 그림 · 제목 · 설명과 다음 행동 하나를 가운데에 모읍니다. 로딩과 오류는 비어 있는 것이 아닙니다 | [EmptyState](../molecules/empty-state.md) |
| 이름표 붙은 숫자 | `Stat` | 사용자가 따로 읽는 숫자에만 씁니다. 숫자를 장식으로 나열하는 띠는 만들지 않습니다 | [Stat](../molecules/stat.md) |
| 이름과 값의 기록 | `DescriptionList` | 읽기 전용입니다. 값을 고치게 하려면 입력입니다 | [DescriptionList](../molecules/description-list.md) |
| 사람이나 대상의 표식 | `Avatar` · `Avatar.Group` | 그림이나 머리글자를 컨트롤 크기의 정사각형에 담고, 그룹은 넘치는 수를 칩 하나로 줄입니다. 상태를 한 낱말로 붙이려면 Badge입니다 | [Avatar](../molecules/avatar.md) |
| 화면의 머리 | `PageHeader` | 되돌아가기 · 제목 · 설명 · 행동을 한 머리로 묶습니다 | [PageHeader](../molecules/page-header.md) |
| 설정 한 줄 | `SettingRow` | 이름이 앞에, 결정하는 컨트롤이 끝에 섭니다. 오류 칸은 없습니다 | [SettingRow](../molecules/setting-row.md) |
| 제목이 있는 내용 묶음 | `Panel` | 바탕 위의 첫 면입니다. 접을 수 있고, 표를 가장자리까지 채우는 `flush`가 있습니다 | [Panel](../components/panel.md) |
| 기록의 목록 | `Table` | 네이티브 표 위에 밀도 · 숫자 열 · 선택 행 · 정렬 머리가 얹혀 있습니다 | [Table](../components/table.md) |
| 쪽으로 나눈 목록의 쪽 이동 | `Pager` | 쪽 수를 아는 목록에 씁니다. 번호는 자리 수가 정해진 창으로 보이고, 무한 스크롤이나 "더 보기"는 이 부품의 일이 아닙니다 | [Pager](../molecules/pager.md) |
| 탭 줄과 아래 패널 | `Tabs` | 진짜 `tablist`입니다. 보기를 바꾸는 값이면 SegmentControl이고, 아래 내용 한 덩어리를 바꾸면 Tabs입니다 | [Tabs](../components/tabs.md) |
| 같은 모양의 버튼 줄 | `Toolbar` | 버튼이 스무 개여도 Tab 정지는 하나이고 방향키로 움직입니다 | [Toolbar](../components/toolbar.md) |
| 버튼 하나가 여는 행동 목록 | `Menu` | 방향키 · Home · End와 글자 입력으로 움직이고, 항목을 고르면 닫히며, 켜고 끄는 항목도 둘 수 있습니다 | [Menu](../components/menu.md) |
| 화면 옆의 내비게이션 | `Sidebar` | 넓은 화면에서는 레일, 좁은 화면에서는 서랍입니다. 항목은 `Sidebar.Item as={Link}`로 라우터에 잇습니다 | [Components](../components/sidebar.md) |
| 컨트롤 곁에 뜨는 짧은 설명 | `Tooltip` | 가리키거나 키보드로 닿으면 열리고 포커스를 가져가지 않습니다. 눌러야 하는 것이 든 층은 Floating이고, 터치 사용자에게도 꼭 필요한 글은 Tooltip에만 두지 않습니다 | [Tooltip](../components/tooltip.md) |
| 떠서 열리는 작은 패널 | `Floating` | 누르면 여는 popover와 modal입니다. 면 · 여백은 Content가 정합니다 | [Float](../primitives/float.md) |
| 이동 | `Link` · `<Button as={Link}>` | 문장 안의 이동은 Link, 버튼 모양의 이동은 Button의 `as`로 태그 하나만 그립니다 | [Atoms](../atoms/README.md#as--같은-자리의-역할을-바꾸는-축) |
| 글자 없는 행동 | `IconButton` | `aria-label`이나 `aria-labelledby`로 이름이 필수이고 정사각형을 지킵니다 | [Atoms](../atoms/README.md#button--iconbutton--spinner--link) |
| 문장 안의 강조 · 구분선 · 이름 | `Marker` · `Divider` · `Label` | 형광펜 한 줄, 선 한 줄, label 역할의 글입니다 | [Atoms](../atoms/README.md#목록) |

## 패키지에 없는 것

아래 셋은 패키지가 내놓지 않는 부품입니다. 있다고 가정하고 prop을 쓰면 컴파일이 되지 않으므로, 지금 쓸 수 있는 길을 함께 적습니다.

| 없는 것 | 지금 쓸 수 있는 것 |
| --- | --- |
| Menu | 누르면 여는 층은 [Floating](../primitives/float.md), 항목 사이의 방향키 이동은 [RovingFocus](../primitives/focus.md)가 맡습니다. 두 부품을 앱이 엮고, 항목의 모습은 `Button`을 씁니다 |
| Combobox | `Select`는 목록에서 고르기만 하고 글자를 쳐서 걸러내지 않습니다. 걸러내는 입력이 필요하면 앱이 `Field`와 목록을 엮고, 걸러낸 결과가 바뀐 것은 [`announce`](../primitives/a11y.md#상태-변화-알리기)로 알립니다 |
| Card | 바탕 위에 처음 놓이는 면은 `Panel`이고, 제목 줄이 없는 면은 `Surface`입니다. 숫자마다 면을 두르지 않습니다 |

이 목록이 비어 있는 것은 우연이 아니라 [원칙 7](../get-started/philosophy.md#원칙-7-닫혀-있되-막다른-길은-없다)의 결과입니다. 시스템은 닫혀 있되, 부품이 없는 자리에서는 Primitive와 hook이 타입이 지켜보는 통로로 열려 있습니다. 위의 조합은 패키지가 시험하는 부품이 아니므로, 만든 쪽에서 키보드와 읽기 도구로 확인해야 합니다.

## 강조는 영역마다 하나

한 영역에는 solid 버튼을 하나만 둡니다. 영역의 주 행동이 그 버튼이고, 나머지는 `hairline` · `ghost` · `soft`로 물러납니다. 목록이나 메뉴에서 고른 항목은 검은 면이 아니라 `framed`, 곧 옅은 면을 `border.base` 선 한 줄이 두른 모습입니다. `Sidebar`의 현재 항목과 `Toolbar`의 켜진 버튼이 그 모습이라 화면 안에서 고른 것의 표시가 하나로 읽힙니다. `Tabs`는 고른 탭을 막대나 고른 면으로 표시하며, 검은 면으로 채우지 않습니다. 색이 무엇을 말하는지는 [Color](../foundations/color.md#accent--variant)와 [철학](../get-started/philosophy.md)이 설명합니다.

패널 · 폼 · 필터 줄 안의 버튼과 세그먼트는 `shape="rounded"`입니다. 알약(`pill`)은 화면의 주 행동 버튼이 기본으로 입는 모양이고, 떠 있는 `track` SegmentControl은 홀로 놓일 때만 씁니다.

## Atom인가 Primitive인가

모양이 필요하면 Atom을, 접근 가능한 관계나 동작만 필요하면 Primitive를 씁니다. `Button`은 `Pressable`에 모양을 입힌 것이고, 앱이 자기 모양을 그리면서 눌림만 얻으려면 `Pressable`을 씁니다. 두 계층은 이어져 있어서, Atom의 모양을 부품의 동작에 입히는 길은 `<Button as={Floating.Trigger}>`처럼 `as`로 하나뿐입니다. 반대로 Primitive가 Atom을 대상으로 삼는 `<Floating.Trigger as={Button}>`은 개발 오류입니다. 각 계층의 소개는 [Primitives](../primitives/README.md)와 [Atoms](../atoms/README.md)에 있습니다.

Primitive 가운데 화면에서 자주 닿는 것은 아래와 같습니다.

| 필요 | Primitive |
| --- | --- |
| 여백 · 크기를 가진 요소와 글자 · 아이콘 | `Box` · `Text` · `Icon` |
| 면을 가진 요소, 색을 가진 요소 | `Surface` · `Paint` |
| 늘어놓기 | `Stack` · `Inline` · `Grid` |
| 눌림 · 선택 · 컨트롤의 크기 | `Pressable` · `Selectable` · `SelectableGroup` · `Control` |
| 떠 있는 층 · 끌기 · 방향키 이동 | `Floating` · `Draggable` · `Droppable` · `RovingFocus` |
| 접근성 | `FocusScope` · `VisuallyHidden` · `Scroll` · `Portal` · `LiveRegion` |
