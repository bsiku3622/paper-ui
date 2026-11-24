# Choosing a part

This page starts from what you want to build and ends at a part and the page that documents it. You do not need the layer names to read it; the layers come up once, in the last section. Each reason is one line, so the full contract lives in the page on the right.

## From a need to a part

A table to walk one line at a time. Every part is imported from `@studio-baeks/paper-ui`.

| Need | Part to pick | Why | Page |
| --- | --- | --- | --- |
| On and off | `Switch` · `Checkbox` | A setting that applies at once is a Switch; a value sent together on submit is a Checkbox. This split is a common convention, not a rule the Atom docs state. Both are native inputs | [Atoms](../atoms/README.md#list) |
| One of a few | `SegmentControl` · `Radio` | With three choices or fewer, the Playground draws a SegmentControl. That threshold is a convention the site uses for its own controls, not a rule of the package. A Radio fits when each choice carries a description and stands in a form | [Atoms](../atoms/README.md#list) |
| One of many | `Select` | Paper draws the list; the value and the ref in a form belong to a hidden native select | [Atoms](../atoms/README.md#list) |
| One line of text · several lines | `Field` · `Textarea` | Helper actions such as clear and show password belong to Field | [Atoms](../atoms/README.md#list) |
| A number in a range | `Slider` | It is a native `input type=range`, so the browser owns dragging and the arrow keys | [Atoms](../atoms/README.md#list) |
| An input's name, description and error | `FormField` | It ties the label, description and error ids to one input each | [Field](../primitives/field.md) |
| One date · a period | `DatePicker` · `DateRangePicker` | A button in the shape of an input field opens the calendar. The calendar left open is `Calendar` · `RangeCalendar` | [Calendar · DatePicker](../components/date-picker.md) |
| Choosing files · dropping files | `FileTrigger` · `FileDrop` | Give the same `onFiles` to both and one function handles both | [Press](../primitives/press.md#filetrigger) · [Drag](../primitives/drag.md#filedrop) |
| Progress with no known end | `Spinner` | For when you cannot say how long it takes. Its name comes from `label`, which defaults to the language's phrase | [Atoms](../atoms/README.md#button--iconbutton--spinner--link) |
| Progress with a value | `Progress` | With `value` it fills; without one, the whole bar pulses as an open-ended progress. A name through `aria-label` or `aria-labelledby` is required | [Atoms](../atoms/README.md#progress) |
| A confirmation that ends in yes or no | `ConfirmDialog` | It brings cancel and confirm, a lock while it waits, and one line for a failure. For something that cannot be undone, `tone="danger"` makes it an `alertdialog` whose initial focus is the cancel button | [ConfirmDialog](../molecules/confirm-dialog.md) |
| A dialog with input fields or several steps | `Dialog` | To build by hand a confirmation that must not close without a choice, give `role="alertdialog"` with `dismissable={false}` and `keyboardDismissDisabled` together | [Dialog](../components/dialog.md) |
| Telling what just happened, then taking it away | `Toast` · `useToast` | It stacks at the bottom, leaves on its own, and is read once as it appears. It can carry one action such as undo | [Toast](../components/toast.md) |
| A message that does not stop the flow | `Notice` | One sentence about the whole screen or panel, and it stays in its place. An error on one input is `FormField`'s `error`, and a message that leaves on its own is a Toast | [Notice](../molecules/notice.md) |
| A status in one word | `Badge` | If it needs a sentence, use Notice | [Atoms](../atoms/README.md#list) |
| An empty list, panel or screen | `EmptyState` | It gathers a picture, a title, a description and one next action in the middle. Loading and errors are not emptiness | [EmptyState](../molecules/empty-state.md) |
| A number with a label | `Stat` | Only for a number the user reads on its own. It makes no decorative strip of numbers | [Stat](../molecules/stat.md) |
| A record of names and values | `DescriptionList` | Read-only. If the value is to be edited, use an input | [DescriptionList](../molecules/description-list.md) |
| A mark for a person or a thing | `Avatar` · `Avatar.Group` | It puts a picture or initials in a control-sized square, and a group folds the overflow into one chip. A status in one word is a Badge | [Avatar](../molecules/avatar.md) |
| The head of a screen | `PageHeader` | It joins back link, title, description and actions into one head | [PageHeader](../molecules/page-header.md) |
| One line of settings | `SettingRow` | The name stands in front and the control that decides stands at the end. It has no error slot | [SettingRow](../molecules/setting-row.md) |
| A titled group of content | `Panel` | The first surface on the ground. It can fold, and `flush` fills the edges with a table | [Panel](../components/panel.md) |
| A list of records | `Table` | Density, numeric columns, selected rows and sortable headers on a native table | [Table](../components/table.md) |
| Moving between the pages of a paged list | `Pager` | For a list whose page count you know. The numbers show as a window with a fixed number of slots, and infinite scroll or a "load more" button is not this part's job | [Pager](../molecules/pager.md) |
| A row of tabs with a panel below | `Tabs` | A real `tablist`. A value that changes the view is a SegmentControl; one block of content below is Tabs | [Tabs](../components/tabs.md) |
| A row of buttons of one kind | `Toolbar` | Twenty buttons are still one Tab stop, moved with the arrow keys | [Toolbar](../components/toolbar.md) |
| A list of actions that one button opens | `Menu` | It moves by the arrow keys, Home, End and typing, closes when an item is chosen, and can hold toggle items | [Menu](../components/menu.md) |
| Navigation beside the screen | `Sidebar` | A rail on wide screens and a drawer on narrow ones. Join items to a router with `Sidebar.Item as={Link}` | [Components](../components/sidebar.md) |
| A short explanation beside a control | `Tooltip` | It opens when the control is pointed at or reached by the keyboard, and takes no focus. A layer with something to press in it is Floating, and text that touch users need too is not kept only in a Tooltip | [Tooltip](../components/tooltip.md) |
| A small panel that floats open | `Floating` | A popover and a modal opened by pressing. The Content decides face and padding | [Float](../primitives/float.md) |
| Going somewhere | `Link` · `<Button as={Link}>` | A link in a sentence is Link; a link that looks like a button draws a single tag through Button's `as` | [Atoms](../atoms/README.md#as--the-axis-that-changes-the-role-in-the-same-place) |
| An action with no text | `IconButton` | A name through `aria-label` or `aria-labelledby` is required and it keeps its square | [Atoms](../atoms/README.md#button--iconbutton--spinner--link) |
| Emphasis in a sentence · a rule · a name | `Marker` · `Divider` · `Label` | One highlighter stroke, one line, text in the label role | [Atoms](../atoms/README.md#list) |

## What the package does not have

The three below are not parts the package ships. Writing their props as if they existed does not compile, so each row names what you can use now.

| Missing | What you can use now |
| --- | --- |
| Menu | The layer that opens on press is [Floating](../primitives/float.md), and arrow-key movement between items is [RovingFocus](../primitives/focus.md). The app joins the two and uses `Button` for the items' look |
| Combobox | `Select` only picks from a list; it does not filter by typing. If you need a filtering input, the app joins a `Field` and a list, and announces that the filtered results changed with [`announce`](../primitives/a11y.md#announcing-state-changes) |
| Card | The first surface on the ground is `Panel`, and a surface without a title bar is `Surface`. Do not wrap each number in a surface |

That this list is short of parts is no accident; it follows from [Principle 7](../get-started/philosophy.md#principle-7-closed-but-no-dead-ends). The system is closed, but where a part is missing, Primitives and hooks are open as typed passages. The compositions above are not parts the package tests, so check their keyboard and screen-reader behaviour yourself.

## One emphasis per area

Put only one solid button in an area. It is the area's main action, and the others step back to `hairline`, `ghost` or `soft`. The item chosen in a list or menu is not a black fill but `framed`, a soft face wrapped in one `border.base` line. The current `Sidebar` item and a `Toolbar` button that is on look like that, so the mark of what is chosen reads as one thing across a screen. `Tabs` marks the chosen tab with a bar or a chosen face, and never with a black fill. What color says is explained in [Color](../foundations/color.md#accent--variant) and the [philosophy](../get-started/philosophy.md).

Buttons and segments inside a panel, a form or a filter bar are `shape="rounded"`. The pill is the shape a screen's main action button wears by default, and the floating `track` SegmentControl is used only when it stands alone.

## Atom or Primitive

Use an Atom when you need a look, and a Primitive when you need only the accessible relation or the behaviour. `Button` is `Pressable` with a look put on, and if the app draws its own look and wants only the press, it uses `Pressable`. The two layers are connected, and the one way to put an Atom's look on a part's behaviour is `as`, as in `<Button as={Floating.Trigger}>`. The reverse, `<Floating.Trigger as={Button}>`, where a Primitive takes an Atom as its target, is a development error. Each layer is introduced in [Primitives](../primitives/README.md) and [Atoms](../atoms/README.md).

These are the Primitives a screen reaches for most.

| Need | Primitive |
| --- | --- |
| An element with padding and size, text and icons | `Box` · `Text` · `Icon` |
| An element with a face, an element with color | `Surface` · `Paint` |
| Laying out | `Stack` · `Inline` · `Grid` |
| Press, selection, control size | `Pressable` · `Selectable` · `SelectableGroup` · `Control` |
| A floating layer, dragging, arrow-key movement | `Floating` · `Draggable` · `Droppable` · `RovingFocus` |
| Accessibility | `FocusScope` · `VisuallyHidden` · `Scroll` · `Portal` · `LiveRegion` |
