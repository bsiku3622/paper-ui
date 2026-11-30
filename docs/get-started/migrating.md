# 이전 안내

이 페이지는 paper-ui를 이전 버전에서 올릴 때 코드에서 바뀌는 것, 코드를 그대로 두어도 화면에서 달라지는 것, 올린 뒤 확인할 것을 버전마다 모아 둡니다. 가장 새 버전의 절이 맨 위에 있고, 이후 버전은 그 위에 자기 절을 더합니다.

## 0.1.5에서 0.2.0으로

0.2.0은 데이터 표 · 패널 · 대화상자 · 탭 · 도구 막대 · 알림(Toast) · 진행 막대 · 파일 부품 · `framed` variant와 Molecules 층을 더하고, 컨트롤 모서리 `sharp`를 뺍니다. 0.1.5가 내놓은 이름은 하나도 없애거나 바꾸지 않았고(API 테스트가 0.1.5의 기록과 견주어 지킵니다), 빠진 것은 `shape` · `controlShape`가 받던 값 `sharp` 하나입니다. `sharp`를 쓰지 않았다면 코드를 고치지 않아도 올릴 수 있습니다. 다만 선택된 컨트롤과 다크의 첫 면은 코드 변경 없이 모습이 달라지므로 아래 두 절을 먼저 읽어 주세요.

### 고쳐야 하는 것

컨트롤 모서리는 이제 `small` · `rounded` · `pill` 세 단계입니다. 각진 컨트롤은 늘 둥근 면 안에 섰고(면의 곡률 `radius.surface`는 `controlShape`를 따르지 않습니다), 어울리지 않았습니다. `shape="sharp"`나 `controlShape="sharp"`를 준 곳은 가장 가까운 단계인 `small`(xs 4, sm부터 6)로 바꿉니다. TypeScript를 쓰면 타입 검사가 그 자리를 찾아 줍니다([Shape](../foundations/shape.md#radius)).

### 새로 생긴 이름

이름 옆의 타입은 같은 자리에서 함께 내놓은 것입니다. 이 목록의 이름은 모두 0.2.0에서 처음 생겼습니다.

| 이름 | 계층 | 하는 일 | 문서 |
| --- | --- | --- | --- |
| `Table` · `TableProps` · `TableSectionProps` · `TableRowProps` · `TableHeaderProps` · `TableCellProps` · `TableSort` | Component | 네이티브 `<table>` 위의 데이터 표입니다. `Table.Head` · `Body` · `Row` · `Header` · `Cell`을 JSX에 그대로 놓습니다 | [Table](../components/table.md) |
| `DENSITIES` · `Density` | Foundations | 표 칸 위아래 여백의 세 단계(`compact` · `regular` · `comfortable`) 어휘입니다 | [Table](../components/table.md) |
| `Panel` · `PanelProps` · `PanelTitleElement` | Component | 제목이 있는 카드이자 바탕 위의 첫 면입니다. 접을 수 있고 `flush`가 표를 가장자리까지 채웁니다 | [Panel](../components/panel.md) |
| `Dialog` · `DialogProps` · `DialogContentProps` · `DialogActionsLayout` | Component | `Floating`의 modal 위에 선 제목 있는 대화상자입니다. `Dialog.Trigger` · `Content` · `Close`로 이룹니다 | [Dialog](../components/dialog.md) |
| `DIALOG_SIZES` · `DialogSize` | Foundations | 대화상자 폭의 세 단계(`sm` · `md` · `lg`) 어휘입니다 | [Dialog](../components/dialog.md) |
| `Tabs` · `TabsProps` · `TabsListProps` · `TabsTabProps` · `TabsPanelProps` · `TabsVariant` · `TabsActivation` | Component | 패널과 짝을 이루는 진짜 tablist입니다. `underline`과 `pill` 두 모습이 있습니다 | [Tabs](../components/tabs.md) |
| `Toolbar` · `ToolbarProps` · `ToolbarGroupProps` · `ToolbarButtonProps` · `ToolbarDividerProps` | Component | `RovingFocus` 위에 서서 Tab 정지가 하나인 버튼 줄입니다 | [Toolbar](../components/toolbar.md) |
| `Toast` · `useToast` · `ToastProps` · `ToastAction` · `ToastFunction` · `ToastOptions` · `ToastPlacement` | Component | 바닥에 쌓였다가 저절로 사라지는 알림입니다. `useToast()`가 알림을 띄우는 함수를 돌려줍니다 | [Toast](../components/toast.md) |
| `Menu` · `MenuProps` · `MenuTriggerProps` · `MenuContentProps` · `MenuItemProps` · `MenuCheckItemProps` · `MenuHeadingProps` · `MenuDividerProps` | Component | 버튼이 여는 행동 목록입니다. 방향키 · Home · End · 글자 입력으로 움직이고 `role="menu"`입니다. 여는 버튼은 `<Button as={Menu.Trigger}>`로 만듭니다 | [Menu](../components/menu.md) |
| `Tooltip` · `TooltipProps` · `TooltipTriggerProps` · `TooltipContentProps` | Component | 컨트롤을 가리키거나 키보드로 닿으면 뜨는 짧은 글입니다. `role="tooltip"`이고 포커스를 가져가지 않습니다. 대상은 `<IconButton as={Tooltip.Trigger}>`로 만듭니다. `Floating.Content`는 `role="tooltip"`도 받습니다 | [Tooltip](../components/tooltip.md) |
| `Progress` · `ProgressProps` | Atom | 네이티브 `<progress>`로 그린 진행 막대입니다. `value`가 없으면 맥동하는 미정 진행입니다 | [Progress](../atoms/README.md#progress) |
| `PROGRESS_VARIANTS` · `ProgressVariant` | Foundations | 진행 막대의 두 모습(`track` · `line`) 어휘입니다 | [Progress](../atoms/README.md#progress) |
| `FileTrigger` · `FileTriggerProps` | Primitive | 누르면 파일 선택창을 여는 부품입니다. `onFiles`가 `File` 배열을 받습니다 | [Press](../primitives/press.md#filetrigger) |
| `Scroll` · `ScrollProps` · `useOverflowing` · `OverflowingOptions` · `OverflowingResult` | Primitive | 넘칠 때만 Tab 정지와 이름 있는 `region`이 되는 스크롤 상자와 그 측정 훅입니다 | [A11y](../primitives/a11y.md#scroll) |
| `isTextEntryTarget` | Primitive | 이벤트 대상이 키 입력을 글자로 받는 자리인지 알려 주는 함수입니다. 전역 단축키가 입력 안에서 비켜설 때 씁니다 | [A11y](../primitives/a11y.md#글자를-받는-자리) |
| `FileDrop` · `FileDropProps` · `FileDropState` | Primitive | 끌어 온 파일을 받는 부품으로 `FileTrigger`의 짝입니다 | [Drag](../primitives/drag.md#filedrop) |
| `Notice` · `NoticeProps` | Molecule | 자리에 남는 한 줄 안내입니다. tone이 role을 정합니다 | [Notice](../molecules/notice.md) |
| `NOTICE_TONES` · `NoticeTone` | Foundations | `neutral`과 네 상태로 이루어진 tone 어휘입니다. Toast도 씁니다 | [Notice](../molecules/notice.md) |
| `EmptyState` · `EmptyStateProps` · `EmptyStateTitleElement` | Molecule | 목록 · 패널 · 화면이 비었을 때 가운데에 모으는 그림 · 제목 · 설명 · 행동입니다 | [EmptyState](../molecules/empty-state.md) |
| `EMPTY_STATE_SIZES` · `EmptyStateSize` | Foundations | EmptyState의 두 크기(`md` · `sm`) 어휘입니다 | [EmptyState](../molecules/empty-state.md) |
| `Stat` · `StatProps` · `StatGroupProps` | Molecule | 이름표가 붙은 숫자 하나이고, `Stat.Group`이 여럿을 늘어놓습니다 | [Stat](../molecules/stat.md) |
| `STAT_SIZES` · `StatSize` | Foundations | Stat 값의 크기 어휘입니다 | [Stat](../molecules/stat.md) |
| `DescriptionList` · `DescriptionListProps` · `DescriptionListItemProps` | Molecule | 읽기 전용의 이름과 값 기록입니다. `dl` 안에 `div`로 묶은 `dt`와 `dd`입니다 | [DescriptionList](../molecules/description-list.md) |
| `DESCRIPTION_LAYOUTS` · `DescriptionLayout` | Foundations | DescriptionList의 배치(`rows` · `grid`) 어휘입니다 | [DescriptionList](../molecules/description-list.md) |
| `PageHeader` · `PageHeaderProps` · `PageHeaderTitleElement` | Molecule | 화면이나 구역의 머리입니다. 제목 요소와 시각 크기를 따로 정합니다 | [PageHeader](../molecules/page-header.md) |
| `HEADER_LEVELS` · `HeaderLevel` | Foundations | PageHeader의 두 단계(`page` · `section`) 어휘입니다 | [PageHeader](../molecules/page-header.md) |
| `SettingRow` · `SettingRowProps` · `SettingRowListProps` | Molecule | 한 줄에 결정 하나입니다. 이름이 앞에, 컨트롤이 끝에 서고 오류 칸은 없습니다 | [SettingRow](../molecules/setting-row.md) |
| `Pager` · `PagerProps` | Molecule | 쪽 수를 아는 목록의 쪽 이동입니다. 번호는 자리 수가 정해진 창으로 보입니다 | [Pager](../molecules/pager.md) |
| `Avatar` · `AvatarProps` · `AvatarGroupProps` | Molecule | 사람이나 대상의 표식입니다. `Avatar.Group`이 넘치는 수를 칩 하나로 줄입니다 | [Avatar](../molecules/avatar.md) |
| `ConfirmDialog` · `ConfirmDialogProps` | Molecule | `Dialog` 위의 예·아니오 확인입니다. 기다리는 동안의 잠금과 실패한 한 줄을 갖춥니다 | [ConfirmDialog](../molecules/confirm-dialog.md) |
| `WEEKDAYS` · `Weekday` | Foundations | 한 주가 시작하는 요일(`sun` · `mon` · … · `sat`) 어휘입니다. 날짜 부품의 `firstDayOfWeek`가 받습니다 | [DatePicker](../components/date-picker.md) |
| `GLYPHS` · `Glyph` · `GLYPH_PATHS` | Foundations | 글리프 표입니다. `GLYPH_PATHS`가 이름마다 24 격자의 path 하나를 갖고, `Icon`의 `glyph`가 그 이름을 받습니다 | [Icon](../primitives/content.md#icon) |

이미 있던 이름에 새로 생긴 자리도 둘 있습니다. `Icon`은 `glyph`를 받아 글리프 표의 모양을 그립니다([Icon](../primitives/content.md#icon)). `Droppable`의 `getDropOperation`이 받는 `DragTypes`에 `hasFiles`가 더해졌습니다. 드래그가 파일을 싣고 있는지를 알려 주며, 파일의 종류를 드래그 도중에 알려 주지 않는 엔진에서도 같은 답을 줍니다([Drag](../primitives/drag.md)).

Molecules는 Atom과 Component 사이에 새로 생긴 실험 단계의 층입니다. 독립된 앱들이 같은 모양으로 손수 짜 온 작은 조합을 모은 것이고, 자기 값을 갖지 않습니다([Molecules](../molecules/README.md)).

### 코드를 고치지 않아도 달라지는 것

- 선택된 `hairline` · `ghost` · `muted` 컨트롤(`selected`, `data-selected`, `aria-current`)은 이제 `framed`와 같은 모습입니다. 그 accent의 `soft` 면을 `border.base` 선 한 줄이 두른 모습으로, 이전에는 `soft` 면만 깔려 포인터가 올라간 모습과 구별되지 않았습니다. 선이 없던 컨트롤은 선택되는 동안 선의 자리를 얻고 크기는 그대로입니다([Color](../foundations/color.md#accent--variant)).
- `Sidebar.Item`은 현재 항목이든 아니든 늘 `ghost`이고, 현재 항목은 `aria-current`가 그립니다.
- 새 variant `framed`가 `VARIANTS`에서 `soft` 뒤에 섭니다. 그 뒤에 있던 항목의 자리는 한 칸씩 밀립니다.
- 부품의 아이콘은 이제 글리프 표에서 옵니다. 그래서 24 격자에서 몇 모양이 1단위 안팎 움직였습니다. 체크가 다시 그려졌고, 꺾쇠는 0.5단위 옮겨졌고, 상태 아이콘의 원은 반지름 9에서 8.5가 되었습니다. `Table`의 정렬 화살표는 표의 `arrow-up` · `arrow-down`입니다.
- 다크의 첫 면은 면 하나로 섭니다. 다크의 `resting` 깊이(`shadow` prop)는 이제 아무것도 그리지 않습니다. 이전에는 흰색 10% 1px 고리를 그렸습니다. 라이트는 달라지지 않았습니다([Layout의 elevation](../foundations/layout.md#elevation--위치와-쌓임과-그림자는-한-단위다)).

그 밖에 앱이 알아챌 수 있는 동작이 바뀐 곳은 아래와 같습니다. 전문은 패키지의 `CHANGELOG.md`에 있습니다.

- `DatePicker`와 `DateRangePicker`는 실제 날이 아닌 문자열(`2026-02-31` 같은 값)을 빈 값으로 읽어, 자리 표시를 보이고 빈 문자열을 보냅니다. 시작이 끝보다 늦은 기간은 두 날을 맞바꿔 읽습니다.
- `Calendar`와 `RangeCalendar`의 방향키는 가장 가까운 `dir` 조상을 따르고, `min`이 `max`보다 늦으면 더는 던지지 않고 두 한계를 무시합니다.
- `Select`의 글자 찾기는 Paper가 정한 locale로 대소문자를 접습니다. `locale="tr"`에서 `I`는 `Irmak`을, `i`는 `İzmir`을 찾습니다.
- `PaperProvider`를 `key`로 갈아 끼우면 새 Provider가 자기 `storageKey`와 `defaultTheme`를 갖고, 이전 값이 남지 않습니다.
- `Field`의 `clearable`은 `readOnly` 입력을 지우지 않습니다. 선택된 `Button`이 앵커이면 `aria-pressed` 대신 `aria-current="page"`를 답니다.
- `Selectable` 같은 `div` 위의 눌림 부품은 Space를 키를 뗄 때 누릅니다. native 버튼과 같습니다.

### 올린 뒤 확인할 것

1. 다크 스냅샷이나 시각 테스트가 있으면 다시 찍습니다. 첫 면의 고리가 사라져 모든 다크 면의 가장자리가 달라집니다.
2. `VARIANTS`를 인덱스로 읽거나 배열의 위치로 짝을 짓는 코드가 있는지 찾습니다. `soft` 뒤의 위치가 바뀝니다.
3. 선택된 모습을 앱의 CSS로 덮어 두었으면, 이제 부품이 선 한 줄을 함께 그리므로 이중으로 그려지지 않는지 봅니다.
4. 다크에서 면이 바탕과 같은 색이라 가장자리가 필요한 자리는 그 면에 `border`를 줍니다.

### 새 문구

`close`("Close", "닫기")는 `Dialog`의 닫기 버튼 이름입니다. Molecules와 Toast도 자기 문구를 말하므로 `PaperMessages`에 `noticeInfo` · `noticeSuccess` · `noticeWarning` · `noticeError` · `pagerLabel` · `pagerPrevious` · `pagerNext` · `pagerPage` · `avatarMore` · `confirmConfirm` · `confirmCancel` · `confirmFailed` · `toastRegion` · `toastDismiss`가 영어와 한국어로 더해졌습니다. `PaperProvider`의 `messages`가 키마다 덮어씁니다([테마와 언어](../primitives/README.md#테마와-언어)).

```tsx
import type { ReactNode } from "react";
import { PaperProvider } from "@studio-baeks/paper-ui";

export function Root({ children }: { children: ReactNode }) {
  return <PaperProvider messages={{ close: "Dismiss" }}>{children}</PaperProvider>;
}
```
