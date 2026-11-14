# Changelog

Every published version has a `## <version>` heading below, newest first. The recorded API surface (`api/surface.json`)
moves only with a version that has one: `pnpm api:update` refuses otherwise.

## 0.1.6

- `Table`, a Component for data tables, built on the native `<table>` so semantics, `colSpan` and column sizing stay the browser's: `Table.Head`, `Table.Body`, `Table.Row`, `Table.Header` and `Table.Cell`. `density` (`compact`, `regular`, `comfortable`, exported as `DENSITIES` and `Density`) sets the cells' block padding to `xs`, `sm` or `md`; a quiet header, one `border.base` line under it and between the rows and none after the last; `numeric` ends the alignment of a column in tabular digits; `inset` sets how far the first and last cell stand from the box's edge, through a variable a surrounding panel can set too. `Table.Row` takes `selected` (`aria-selected` and the selected tint) and `hoverable`; `Table.Header` takes `sort` and `onSort` for a sort button with `aria-sort`; `Table.Cell` takes `truncate`; both take `width`, `minWidth`, `maxWidth` and `hideBelow`. `stickyHeader` with `maxHeight` keeps the header in view. The box scrolls sideways when the table is wider than it, and is focusable only then.
- A new variant, `framed`: the accent's soft face inside one `border.base` line, with the ink of `soft`. It stands after `soft` in `VARIANTS`. A selected `hairline`, `ghost` or `muted` control (`selected`, `data-selected` or `aria-current`) now takes the same look instead of the soft face alone, so a chosen row no longer reads like a hovered one; a control that had no line gets the room for one while selected and keeps its size. `Sidebar.Item` is `ghost` whether current or not, and `aria-current` draws the current one.
- A dark first surface stands by its face alone: the dark `resting` depth (the `shadow` prop) draws nothing, where it drew a 1px ring of 10% white. A surface the colour of the ground that needs an edge takes `border`. Light is unchanged.
- `Panel`, a Component for a titled card, the first surface of a page: a `raised` Surface with `md` corners as a `section` named by its `title` (`titleAs`, `h2` by default), with an `icon` before the title and `actions` at the end of the header bar. The header is a control `sm` plus `sm` above and below (52) high with an `lg` inline inset and one `border.base` line under it while the body shows; with neither a title nor `actions` there is no header. `collapsible`, `open`, `defaultOpen` and `onOpenChange` fold the body from the same small ghost icon button as `Sidebar.Group` (named by the title, `aria-expanded`, `aria-controls`, a turning chevron); a folded body is `hidden`. The body is padded and spaced by `lg`, or `flush`, which sets the outer-inset variable of `Table` to the panel's inset so a table's first and last cell line up with the title. `shadow` and `border` go to the Surface and are off by default.
- `Dialog`, a Component for a modal with a title, on `Floating` with `presentation="modal"`: `Dialog` (`open`, `defaultOpen`, `onOpenChange`), `Dialog.Trigger`, `Dialog.Content` and `Dialog.Close`, the two buttons given to an Atom as `<Button as={Dialog.Trigger}>`. `Dialog.Content` is a `raised` face with `lg` corners and `xl` padding; `title` names it and `description` describes it, `role` is `dialog` or `alertdialog`, `actions` stand in a wrapping row at the end or stacked at full width (`actionsLayout`), and `closeButton` puts a close icon button beside the title. `size` is `sm`, `md` or `lg` (`measure.xs`, `measure.xl` and `container.content`, exported as `DIALOG_SIZES` and `DialogSize`), never wider than the window, and tall content scrolls inside the dialog. `dismissable`, `keyboardDismissDisabled` and `initialFocusRef` are Floating's.
- A new message, `close` ("Close", "닫기"), names the close button of a `Dialog`; `PaperProvider`'s `messages` can override it.
- `Progress`, an Atom for a bar that shows how far something is, drawn by the native `<progress>` (the three engines paint its parts through `::-webkit-progress-bar`, `::-webkit-progress-value` and `::-moz-progress-bar`). `value` and `max` mean what they mean natively, no `value` is an open-ended progress (the whole bar pulses with `loop.pulse`), and `aria-label` is required. `accent` (`primary` by default) colours the fill with the accent's `solid` and the groove is `control.track`. `size` is the control size (`md` by default) and the bar is as tall as the track of a `Slider` of that size, so the two stand level side by side; `variant` (`track` by default, `line`, exported as `PROGRESS_VARIANTS` and `ProgressVariant`) swaps the groove for one thin line, xs (4) of the length scale, that reads no size. The fill's width moves with the `state` role, which Firefox cannot transition on `::-moz-progress-bar`, so there it stands at once.
- `FileTrigger`, a part in Press that opens the file chooser when pressed: a native button and a hidden file input, `onFiles` receiving a real array of `File`, `accept`, `multiple`, `capture` and `disabled`. The input is emptied after each choice so the same file can be chosen twice in a row, so there is no `name`. It has no press mechanism of its own: `<Button as={FileTrigger}>` and `<IconButton as={FileTrigger}>` give it an Atom's look, and `Droppable` owns the drop side.

## 0.1.5

- A popover opened from a trigger that is still pressed keeps its gap: a pressed Button sinks one step, and the panel used to be placed against the sunk trigger, one pixel lower than its `offset` once the trigger came back up. The panel is now placed again when the trigger's press transition ends.
- The `Sidebar` drawer is wider on phones: it stays at least the rail's `width`, and grows to `dimension.width.xl` (360) while leaving `layout.gap.3xl` (48) of scrim at the end of the screen. The rail is unchanged.

## 0.1.4

- A new layer, Components, after Atoms: finished parts built from Atoms and Primitives. `INVENTORY.components` lists `Sidebar`, `Calendar`, `DatePicker`, `RangeCalendar` and `DateRangePicker`.
- `Sidebar`, with `Sidebar.Item`, `Sidebar.Group`, `Sidebar.Divider` and `Sidebar.Footer`: a `<nav>` that is a sticky rail at or above `collapseBelow` and a drawer below it. The drawer is `inert` while closed; open, it contains focus, closes on Escape, on its scrim and on a pressed item, returns focus to what opened it and locks the page scroll. `offset` is the height of the bar above, read by the rail, the drawer and the scrim as one variable. `collapseBelow="always"` keeps it a drawer at every width.
- `Sidebar.Group` takes `collapsible`, `open`, `defaultOpen` and `onOpenChange`: its title stays plain text and a small ghost icon button at its end, named by the title, carries a turning chevron and is joined to the item list by `aria-expanded` and `aria-controls`; a folded list is `hidden`. It needs a title.
- `Sidebar` takes `size` (a control size, `sm` by default) for every `Sidebar.Item`; the rail pads `sm`, and only the current item is strong.
- `Calendar` is a month grid with muted previous and next buttons, day cells on the control ladder (`size`, `xs` by default) and `shape` from the app's control shape. The chosen day is a solid face, today a hairline, and cells outside the month stay empty. Keys, focus and the locale's week start and names come from the React Aria calendar.
- `DatePicker` is an input-frame button (the axes of `Field` and `Select`) that shows the date in the locale's medium format and opens a `Calendar` in a popover. Choosing a day closes it and returns focus. `name` sends the ISO value with a form, and it works inside `FormField`. There is no typing of dates and no range yet.
- `RangeCalendar` chooses a period on the `Calendar` grid. The value is `{ start, end }` (ISO strings, exported as `DateRangeValue`); the first press is the start and the second the end, and `onValueChange` is called once, when the end is set. One soft band runs from the start to the end, the two end days are solid with their inner corners square, and while the end is pending the band previews up to the day the pointer or focus is on. `min` and `max` stay limits only.
- `DateRangePicker` is the `DatePicker` button for a period: the locale's medium date range on one line, `startName` and `endName` hidden inputs, and a popup that closes, and returns focus, when the end is chosen.
- New dependencies: `@react-aria/calendar`, `@react-stately/calendar` and `@internationalized/date`.
- Dark lines are quieter: `border.base`, `strong` and `hover` move one step toward the surfaces (neutral.875, 800 and 700), and the resting edge of a first surface is a 1px line of 10% white instead of 15%. A dark input or mark now reads as its face, since its line is the same grey; the hover line still appears. Light is unchanged.

## 0.1.3

- `SegmentControl` takes `variant="underline"`: no surface, one `border.base` line under the group and an `ink.primary` bar that slides under the chosen choice, so hover only changes the text colour. For a row of tabs that changes the list below it.

## 0.1.2

- Controls take four corners: `shape` is `sharp`, `small`, `rounded` or `pill`. `small` reads a new source, `radius.small` (4 at xs, 6 from sm up), and `sharp` has none. The corners inside a control follow it: SegmentControl's segments, Select's list and options, and Field's clear and reveal buttons.
- `PaperProvider` takes `controlShape`, the shape of every control under it that is not given one. `Textarea` takes `shape` too, without `pill`, and stands rounded under an app that asks for pill.

## 0.1.1

- `Slider` takes `origin`: the fill runs from that value to the thumb, so a range whose 0 means "unchanged" (-100 to 100) fills from the middle.

## 0.1.0

First release. Nothing before it was published: the earlier commits on `origin/main` that also carried the version `0.1.0` were never released, and their token paths and variables promise nothing. The bump gate measures from this release.

- Four entries: `@studio-baeks/paper-ui` (components, hooks, `PaperProvider`), `/tokens` (values and vocabulary, no React and no CSS), `/theme-boot` (the first-paint script) and `/styles.css` (the one global stylesheet, in the cascade layer `pui`).
- Foundations: Color, Typography, Shape, Layout and Motion, authored as sources and emitted as CSS variables, with a theme engine for light, dark and system. The first-order systems read only themselves; the second-order recipes (Control, Line, Elevation) tie them together. The control ladder has five rungs, `xs` to `xl` (32 to 48).
- Primitives in two orders: Element, Content and A11y as the ground; Paint, Control, Press, Select, Float, Drag, Focus, Field and Layout as Box plus one capability.
- Sixteen Atoms built on them: Button, IconButton, Field, Textarea, Select (a list Paper draws, over a native select), Checkbox, Switch, Radio, Label, Badge, Spinner, Divider, Link, Marker, SegmentControl (`track` and `outline`) and Slider.
- Type: the titles, from `hero` to `subheading`, stand at one weight (600) and step down by size alone; reading text (`lead`, `body`, `caption`) is 400.
- Motion: roles for press, hover, state, enter, exit, theme and `reveal`, the entrance a screen plays as it loads (`reveal.load`) or scrolls into view (`reveal.scroll`, with `revealAfter` for siblings). Every role stands still under reduced motion.
- State preview: an element with `data-pui-preview` (written by `previewAttributes`), or under one, is drawn hovered, pressed or focused without a pointer or a key, for a gallery of states.
- `tokens.shape.selection.size` is a source of its own: Checkbox and Radio boxes do not follow the control height, and a Switch track is the box's height and a rim, one and a half times as long.
- `tokens.typography` is `role` and `preset`. The Palette is not public; its CSS variables stay, and `sourceVars()` still names them.
- ESM only; peers `react` and `react-dom` `^18.2.0 || ^19.0.0`.
