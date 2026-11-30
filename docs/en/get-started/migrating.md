# Migrating

This page gathers, version by version, what changes in your code when you upgrade paper-ui from an earlier version, what looks different on screen even if you leave your code alone, and what to check afterwards. The section of the newest version is at the top, and each later version adds its own section above it.

## From 0.1.5 to 0.2.0

0.2.0 adds the data table, the panel, the dialog, tabs, the toolbar, the toast, the progress bar, the file parts, the `framed` variant and the Molecules layer, and drops the `sharp` control corner. It removes and renames no name that 0.1.5 exported (the API test keeps that by comparing against the record of 0.1.5); what is gone is one value that `shape` and `controlShape` took, `sharp`. If you did not use `sharp`, you can upgrade without editing code. A selected control and the first surface in dark mode do look different without any code change, though, so read the next two sections first.

### What to change

The corner of a control now has three steps: `small`, `rounded` and `pill`. A square control always stood inside rounded surfaces (the surface radius `radius.surface` does not follow `controlShape`), and it did not sit with them. Where you gave `shape="sharp"` or `controlShape="sharp"`, give `small`, the nearest step (4 at xs, 6 from sm up). With TypeScript, the type check finds those places for you ([Shape](../foundations/shape.md#radius)).

### New names

The types beside a name are the ones exported in the same place. Every name in this list is new in 0.2.0.

| Name | Layer | What it does | Page |
| --- | --- | --- | --- |
| `Table` · `TableProps` · `TableSectionProps` · `TableRowProps` · `TableHeaderProps` · `TableCellProps` · `TableSort` | Component | A data table on the native `<table>`. You put `Table.Head`, `Body`, `Row`, `Header` and `Cell` straight into the JSX | [Table](../components/table.md) |
| `DENSITIES` · `Density` | Foundations | The vocabulary of the three steps of a table cell's block padding (`compact`, `regular`, `comfortable`) | [Table](../components/table.md) |
| `Panel` · `PanelProps` · `PanelTitleElement` | Component | A titled card and the first surface on the ground. It can fold, and `flush` fills the edges with a table | [Panel](../components/panel.md) |
| `Dialog` · `DialogProps` · `DialogContentProps` · `DialogActionsLayout` | Component | A modal with a title, standing on the modal of `Floating`. It is made of `Dialog.Trigger`, `Content` and `Close` | [Dialog](../components/dialog.md) |
| `DIALOG_SIZES` · `DialogSize` | Foundations | The vocabulary of the three widths of a dialog (`sm`, `md`, `lg`) | [Dialog](../components/dialog.md) |
| `Tabs` · `TabsProps` · `TabsListProps` · `TabsTabProps` · `TabsPanelProps` · `TabsVariant` · `TabsActivation` | Component | A real tablist paired with panels. It has two looks, `underline` and `pill` | [Tabs](../components/tabs.md) |
| `Toolbar` · `ToolbarProps` · `ToolbarGroupProps` · `ToolbarButtonProps` · `ToolbarDividerProps` | Component | A row of buttons that is one Tab stop, standing on `RovingFocus` | [Toolbar](../components/toolbar.md) |
| `Toast` · `useToast` · `ToastProps` · `ToastAction` · `ToastFunction` · `ToastOptions` · `ToastPlacement` | Component | A short notice that stacks at the bottom and leaves by itself. `useToast()` returns the function that shows one | [Toast](../components/toast.md) |
| `Menu` · `MenuProps` · `MenuTriggerProps` · `MenuContentProps` · `MenuItemProps` · `MenuCheckItemProps` · `MenuHeadingProps` · `MenuDividerProps` | Component | A list of actions that a button opens. It has `role="menu"` and moves by the arrow keys, Home, End and typing. The opening button is made with `<Button as={Menu.Trigger}>` | [Menu](../components/menu.md) |
| `Tooltip` · `TooltipProps` · `TooltipTriggerProps` · `TooltipContentProps` | Component | Short text that appears when a control is pointed at or reached by the keyboard. It has `role="tooltip"` and takes no focus. The target is made with `<IconButton as={Tooltip.Trigger}>`. `Floating.Content` also takes `role="tooltip"` | [Tooltip](../components/tooltip.md) |
| `Progress` · `ProgressProps` | Atom | A progress bar drawn by the native `<progress>`. Without `value` it is an open-ended progress that pulses | [Progress](../atoms/README.md#progress) |
| `PROGRESS_VARIANTS` · `ProgressVariant` | Foundations | The vocabulary of the two looks of a progress bar (`track`, `line`) | [Progress](../atoms/README.md#progress) |
| `FileTrigger` · `FileTriggerProps` | Primitive | A part that opens the file chooser when pressed. `onFiles` receives an array of `File` | [Press](../primitives/press.md#filetrigger) |
| `Scroll` · `ScrollProps` · `useOverflowing` · `OverflowingOptions` · `OverflowingResult` | Primitive | A scroll box that is a Tab stop and a named `region` only while it overflows, and the hook that measures it | [A11y](../primitives/a11y.md#scroll) |
| `isTextEntryTarget` | Primitive | A function that tells whether an event target takes key presses as text, for a global shortcut to step aside inside an input | [A11y](../primitives/a11y.md#where-typing-goes) |
| `FileDrop` · `FileDropProps` · `FileDropState` | Primitive | A part that receives dragged-in files, the twin of `FileTrigger` | [Drag](../primitives/drag.md#filedrop) |
| `Notice` · `NoticeProps` | Molecule | One inline message that stays in its place. The tone decides the role | [Notice](../molecules/notice.md) |
| `NOTICE_TONES` · `NoticeTone` | Foundations | The tone vocabulary of `neutral` and the four statuses. Toast uses it too | [Notice](../molecules/notice.md) |
| `EmptyState` · `EmptyStateProps` · `EmptyStateTitleElement` | Molecule | A picture, a title, a description and an action gathered in the middle when a list, panel or screen is empty | [EmptyState](../molecules/empty-state.md) |
| `EMPTY_STATE_SIZES` · `EmptyStateSize` | Foundations | The vocabulary of the two sizes of an EmptyState (`md`, `sm`) | [EmptyState](../molecules/empty-state.md) |
| `Stat` · `StatProps` · `StatGroupProps` | Molecule | One labelled figure, and `Stat.Group` lays several out | [Stat](../molecules/stat.md) |
| `STAT_SIZES` · `StatSize` | Foundations | The vocabulary of the sizes of a Stat's value | [Stat](../molecules/stat.md) |
| `DescriptionList` · `DescriptionListProps` · `DescriptionListItemProps` | Molecule | A read-only record of names and values: a `dt` and `dd` grouped in a `div` inside a `dl` | [DescriptionList](../molecules/description-list.md) |
| `DESCRIPTION_LAYOUTS` · `DescriptionLayout` | Foundations | The vocabulary of the layouts of a DescriptionList (`rows`, `grid`) | [DescriptionList](../molecules/description-list.md) |
| `PageHeader` · `PageHeaderProps` · `PageHeaderTitleElement` | Molecule | The head of a screen or a section. It chooses the title element and the visual size separately | [PageHeader](../molecules/page-header.md) |
| `HEADER_LEVELS` · `HeaderLevel` | Foundations | The vocabulary of the two levels of a PageHeader (`page`, `section`) | [PageHeader](../molecules/page-header.md) |
| `SettingRow` · `SettingRowProps` · `SettingRowListProps` | Molecule | One decision on one line. The name stands at the start, the control at the end, and there is no error slot | [SettingRow](../molecules/setting-row.md) |
| `Pager` · `PagerProps` | Molecule | Moving between the pages of a list whose page count you know. The numbers show as a window with a fixed number of slots | [Pager](../molecules/pager.md) |
| `Avatar` · `AvatarProps` · `AvatarGroupProps` | Molecule | The mark of a person or a thing. `Avatar.Group` folds the overflow into one chip | [Avatar](../molecules/avatar.md) |
| `ConfirmDialog` · `ConfirmDialogProps` | Molecule | A yes/no confirmation on `Dialog`. It brings a lock while it waits and one line for a failure | [ConfirmDialog](../molecules/confirm-dialog.md) |
| `WEEKDAYS` · `Weekday` | Foundations | The vocabulary of the day a week starts on (`sun`, `mon`, …, `sat`). The date parts' `firstDayOfWeek` takes it | [DatePicker](../components/date-picker.md) |
| `GLYPHS` · `Glyph` · `GLYPH_PATHS` | Foundations | The glyph table. `GLYPH_PATHS` holds one path on the 24 grid for each name, and `Icon`'s `glyph` takes the name | [Icon](../primitives/content.md#icon) |

Two existing names gained a member. `Icon` takes `glyph` and draws that shape of the glyph table ([Icon](../primitives/content.md#icon)). `DragTypes`, which a `Droppable`'s `getDropOperation` receives, now has `hasFiles`. It says whether the drag carries files, and it answers the same even in engines that do not list the kinds of the files during the drag ([Drag](../primitives/drag.md)).

Molecules is a new, experimental layer between Atoms and Components. It collects small arrangements that independent apps built the same way by hand, and it has no values of its own ([Molecules](../molecules/README.md)).

### What changes without a code change

- A selected `hairline`, `ghost` or `muted` control (`selected`, `data-selected` or `aria-current`) now has the same look as `framed`: the accent's `soft` face inside one `border.base` line. Before, only the `soft` face was laid down, and it could not be told from a hovered one. A control that had no line gets the room for one while it is selected and keeps its size ([Color](../foundations/color.md#accent--variant)).
- `Sidebar.Item` is `ghost` whether it is current or not, and `aria-current` draws the current one.
- The new variant `framed` stands after `soft` in `VARIANTS`. What stood after it moves one place later.
- The parts now draw their icons from the glyph table, so a few marks moved by about a unit on the 24 grid. The check is redrawn, the chevrons moved by half a unit, and the ring of the status icons went from a radius of 9 to 8.5. The sort arrows of `Table` are the table's `arrow-up` and `arrow-down`.
- The first surface in dark mode stands by its face alone. The dark `resting` depth (the `shadow` prop) now draws nothing; it used to draw a 1px ring of 10% white. Light is unchanged ([Layout's elevation](../foundations/layout.md#elevation--position-stacking-and-shadow-are-one-unit)).

Other behavior that an app can notice has changed in the places below. The full text is in the package's `CHANGELOG.md`.

- `DatePicker` and `DateRangePicker` read a string that is not a real day (a value like `2026-02-31`) as empty: they show the placeholder and post an empty string. A range whose start is later than its end is read with the two days swapped.
- The arrow keys of `Calendar` and `RangeCalendar` follow the nearest `dir` ancestor, and a `min` later than `max` no longer throws; both limits are ignored.
- The type-to-find of `Select` folds letters with the locale Paper resolves. With `locale="tr"`, `I` finds `Irmak` and `i` finds `İzmir`.
- A `PaperProvider` that replaces another by `key` takes its own `storageKey` and `defaultTheme`, and the old values do not stay.
- `Field` with `clearable` does not clear a `readOnly` input. A selected `Button` that is an anchor says `aria-current="page"` instead of `aria-pressed`.
- A pressable part over a `div`, such as `Selectable`, clicks on Space at key up, as a native button does.

### What to check after upgrading

1. If you have dark snapshots or visual tests, take them again. The ring of the first surface is gone, so the edge of every dark surface differs.
2. Look for code that reads `VARIANTS` by index or pairs a list with it by position. The positions after `soft` change.
3. If you overrode the selected look with your app's CSS, check that it is not drawn twice now that the part draws the line as well.
4. Where a dark surface has the colour of the ground and needs an edge, give that surface `border`.

### New wording

`close` ("Close", "닫기") names the close button of a `Dialog`. The Molecules and Toast speak their own wording too, so `PaperMessages` gains `noticeInfo`, `noticeSuccess`, `noticeWarning`, `noticeError`, `pagerLabel`, `pagerPrevious`, `pagerNext`, `pagerPage`, `avatarMore`, `confirmConfirm`, `confirmCancel`, `confirmFailed`, `toastRegion` and `toastDismiss`, in English and Korean. `PaperProvider`'s `messages` overrides each key ([Theme and language](../primitives/README.md#theme-and-language)).

```tsx
import type { ReactNode } from "react";
import { PaperProvider } from "@studio-baeks/paper-ui";

export function Root({ children }: { children: ReactNode }) {
  return <PaperProvider messages={{ close: "Dismiss" }}>{children}</PaperProvider>;
}
```
