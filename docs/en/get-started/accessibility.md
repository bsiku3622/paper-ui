# Accessibility

This page is an index of what paper-ui promises about accessibility, what it leaves to the product, and where each promise is checked. It is not a place to add new promises. Every row points to the contract sentence on the page that owns it, and a contract is kept by a test whose title starts with the contract id.

This repository does not claim a conformance level such as a WCAG grade. The promises are the figures and contracts below: text is 4.5:1, controls and the marks that show their state are 3:1, and the exceptions are named in a list ([Contrast contract](../foundations/color.md#contrast-contract)).

## What the package owns and what the product owns

The package owns what closes inside a part: the roles and `aria-*` links a part carries, keyboard movement and the trapping and restoring of focus, the focus ring, contrast, and the look under `prefers-reduced-motion`, `prefers-contrast` and `forced-colors`. Where a part cannot be used without a name, the type requires one.

The product owns what is outside the part: the content of the name it gives a part, the wording of error messages, page titles and landmarks, where focus goes after a route changes, and the order in which parts are laid out. The words a part says itself (clear, loading and the like) are chosen by `locale` and `messages`, and the package does not write the product's sentences for it. The package only gives the place a sentence sits and the path by which it is read.

## Keyboard

Each row holds only the keys written in that part's doc. A part whose doc does not state its keys is not in this table.

| Part | Keys | What happens | Contract |
|---|---|---|---|
| Sidebar (drawer) | Escape | The drawer closes (`onOpenChange(false)`). While the drawer is open, focus is trapped inside it, and closing returns focus to the element that opened it | [Sidebar](../components/README.md#sidebar) |
| Dialog | Escape | The modal closes and focus returns to the element that opened it. With `keyboardDismissDisabled`, Escape does not close it. Without `initialFocusRef`, the first tab stop inside receives the initial focus | [Dialog](../components/dialog.md#closing-and-first-focus) · [Floating](../primitives/float.md#floating) |
| Select | ↓ ↑ Enter Space · Home End · PageDown PageUp · letters | When closed, it opens the list. When open, it moves the pointed item one step, to either end, or ten steps, and a letter points at the item that starts with it. Enter · Space · Alt+↑ choose the pointed item and close, Escape closes without choosing, and Tab closes without choosing and passes focus on | [Atoms](../atoms/README.md#ref-and-style-targets) |
| SegmentControl | Tab · arrow keys | The tab stop is the one chosen segment, and the arrow keys move the chosen segment. Pressing the chosen segment again does not empty the choice | [Atoms](../atoms/README.md#ref-and-style-targets) |
| RovingFocus | Tab · arrow keys · Home End | The group has one tab stop, the arrow keys move the real focus, and Home · End go to the first and last enabled item. Tab leaves the group | [Focus](../primitives/focus.md#group-focus-navigation) |
| Tabs | ← → · Home End · Enter Space | The row has one tab stop. The arrows move focus to the previous and next tab, Home · End to the first and last tab, and a `disabled` tab is skipped. In automatic activation a tab is chosen the moment focus reaches it, and in `manual` Enter · Space choose it | [Tabs](../components/tabs.md#keyboard) · [Selecting](../components/tabs.md#selecting) |
| Toolbar | Tab · arrow keys · Home End | The row has one tab stop. Horizontally the left and right arrows move focus, vertically up and down, and Home · End go to the start and the end. It stops at the ends without wrapping and skips disabled buttons | [Toolbar](../components/toolbar.md#navigation) |
| Calendar | arrow keys · PageUp PageDown · Home End · Enter Space | Only one day is the tab stop. The arrow keys move by a day and by a week, PageUp · PageDown by a month, Home · End to the first and last day of the month, and Enter · Space choose | [Calendar](../components/date-picker.md#keyboard-and-locale) |
| DatePicker · DateRangePicker | Escape | Closes the popup without changing the value. Choosing a day closes the popup and focus returns to the button | [DatePicker](../components/date-picker.md#datepicker) · [Range](../components/date-picker.md#range) |
| Table (when it overflows sideways) | arrow keys | Only when the table is wider than its box does the scroll box become a tab stop that moves with the arrow keys. When it does not overflow, it is not a tab stop | [Table](../components/table.md#truncating-and-narrow-screens) |

Where several keys do the same thing in one part, they share a row. In an RTL document the horizontal arrow keys are mirrored ([Focus](../primitives/focus.md#group-focus-navigation)).

## Names

Where a part's purpose would be unknown to assistive technology without a name, the type makes the name required. The type blocks it and nothing throws at run time, so it can be missing in JavaScript that skips type checking.

| Part | Where the name goes | How it is enforced | Contract |
|---|---|---|---|
| IconButton | `aria-label` | Required prop (type) | [Atoms](../atoms/README.md#button--iconbutton--spinner--link) |
| Progress | `aria-label` | Required prop (type). Even with visible text beside it, give the same text | [Progress](../atoms/README.md#progress) |
| Sidebar | `label` | Required prop (type). It becomes the name of the `<nav>` | [Sidebar](../components/README.md#sidebar) |
| Sidebar.Group | the title | A collapsible Group used without a title raises an error in development | [Sidebar](../components/README.md#sidebar) |
| Dialog | `title` | Required prop (type). It becomes the modal's name (`aria-labelledby`) | [Dialog](../components/dialog.md#name) |
| Tabs.List | `aria-label` or `aria-labelledby` | One of the two is required (type) | [Tabs](../components/tabs.md#roles) |
| Toolbar | `aria-label` | Required prop (type). A `Toolbar.Button` without text also requires `aria-label` | [Toolbar](../components/toolbar.md#navigation) |
| Spinner | `aria-label` | Standing alone, it has `role="progressbar"` and a name of its own. If it is decoration, `decorative` hides it | [Atoms](../atoms/README.md#button--iconbutton--spinner--link) |
| FormField | label · description · error | FormField links the label's `htmlFor` and the input's `id` · `aria-describedby` · `aria-invalid` | [Field](../primitives/field.md#input-and-description-relations) |

Notice owns delivery rather than a name. A Notice that is not neutral puts its tone word before the body as invisible text, so the meaning does not travel by color alone, and `error` has the `alert` role while `info` · `success` · `warning` have `status` ([Notice](../molecules/notice.md#accessibility)).

## What is visible

**Focus.** The focus ring is one style for the whole package. It is drawn only when focus arrived by keyboard, never on an element focused by pointer, and it follows the element's own curvature ([Focus and transition](../atoms/states.md#focus-and-transition) · [A11y](../primitives/a11y.md#focus-and-hidden-content)).

**Contrast.** Text is 4.5:1, and controls and state marks are 3:1. There are named exceptions. The border of an input and of an off selection mark, a faint selected surface, and the knob of an off Switch fall short of 3:1, and the label, the focus ring and the `aria-*` state supplement them ([Contrast contract](../foundations/color.md#contrast-contract)).

**Tertiary text.** Light `ink.tertiary` is 3.1:1 on a white surface. That is a decision. It makes only text that you can pass by without reading recede on purpose, and under `prefers-contrast: more` it rises to neutral 700 and passes 4.5:1. So it is not used for text you must read to use the UI, like a label or a value ([Contrast contract](../foundations/color.md#contrast-contract) · [Contrast mode](../foundations/color.md#contrast-mode)).

**Contrast mode and forced colors.** Under `prefers-contrast: more`, borders reach 3:1 or more on every surface and a selected item gains an inner line in `ink.primary`. Under `forced-colors: active`, most elements are left to the OS, and only the places where state leans on the background alone are drawn directly in system colors ([Forced colors](../foundations/color.md#forced-colors) · [States](../atoms/states.md#contrast--forced-colors--prefers-contrast--target)).

**Size.** Control heights are xs 32 · sm 36 · md 40 · lg 44 · xl 48, and the minimum size you can press is 24px. A mark whose visible size is smaller than 24px widens an invisible hit area to fill 24px. The contract is that controls do not grow further on a coarse pointer, so the package does not promise that a 32px control fits a finger. The sizes for a screen used by hand and the hit area of a whole row are the product's decision ([Control](../foundations/shape.md#control) · [Target](../foundations/shape.md#target)).

## Motion

Under `prefers-reduced-motion: reduce`, every transition and finite animation ends instantly, and `reveal` is not played at all. Loops (`loop.spin`) do not stop but turn into a pulse (opacity 1 → 0.25 → 1) that signals waiting ([Reduced motion](../foundations/motion.md#reduced-motion)). One movement does not shrink. The Sidebar drawer's slide is the Motion `state` role, so it stays under reduced motion ([Sidebar](../components/README.md#sidebar)).

## Announcements

When there is an element on screen to watch, choose `LiveRegion`; when there is not, choose `announce()`. Mount `LiveRegion` from the start and change only its content, because a live region inserted along with its content may not be read by assistive technology. `announce(message, { politeness?, timeout? })` announces once without leaving an element on screen ([A11y](../primitives/a11y.md#announcing-state-changes)).

## What the build blocks

The package's source and this repository's app and demo sources are checked with the recommended rules of `eslint-plugin-jsx-a11y`. They catch static problems such as an invalid role or aria attribute, a missing alternative text, and a positive `tabindex`. It is set to read the `as` prop as the real element, and `label-has-associated-control` recognizes Checkbox · Radio · Switch · Field · Select · Textarea as controls. paper-ui's own rules (`paper/*`) guard colors, sources and style layers; they are not accessibility rules ([Principle 6](philosophy.md#principle-6-the-build-keeps-the-rules) · [The build enforces the rules](../foundations/README.md#the-build-enforces-the-rules)).

This check looks at paper-ui's source and does not check the code of a product that uses the package. If you want the same check in a product, hanging the same plugin on the product's lint is the product's job. Run-time behavior is kept by the parts' tests and the product's review.

## Checking by hand

Some things an automatic check cannot see, so look at them by hand when you ship a screen.

1. Put the mouse down and use only Tab and Shift+Tab: check that every action is reachable, that the ring is always visible, and that there is no place where focus is trapped or lost. In macOS Safari, by default Tab does not reach buttons and Option+Tab does.
2. Zoom the browser to 200% and check that nothing is clipped or overlapping and that no horizontal scroll appears.
3. Look at the same screen in dark mode.
4. Turn on `prefers-contrast: more` and check that borders and `ink.tertiary` text get darker and that selected items gain an inner line.
5. In `forced-colors` (Windows high contrast), check that selection marks, errors and disabled states are told apart in system colors.
6. Under `prefers-reduced-motion: reduce`, check that loops and entrances stop and the waiting signal remains.

## Known limits

- Light `ink.tertiary` is 3.1:1 on a white surface, and the border of an input and of an off selection mark falls short of 3:1. Both are decisions, and the compensations are written in the contract.
- Controls do not grow on a coarse pointer. Using a small control on a finger-driven screen is the product's call.
- The Sidebar drawer's slide stays under reduced motion.
- Most readers do not announce a `status` region that the server drew from the start. If an announcement must arrive, also call `announce()` ([Notice](../molecules/notice.md#accessibility)).
- Notice has no close button and no behavior that makes it disappear on its own. It is a notice that stays in its place.
