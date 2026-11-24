# Overview

Paper UI is a design system for complex web apps. Its skeleton is pure white and black, and color is added, in small amounts, only where it carries meaning. It combines Atlassian's density, shadcn's restrained neutrals, ChatGPT's quietness and SwiftUI's tidy finish into one grain.

The system is built in five layers. **Foundations** decide every value on the screen. **Primitives** use those values to make the bases (first-order) and the pieces that add one ability to Box (second-order). **Atoms** are controls that do one job on top of them. **Molecules** are small arrangements of a few Atoms, and **Components** are finished parts that only mean something as a set. The docs and the Playground are divided in the same order.

```text
Foundations   Color → Typography → Shape → Layout → Motion
     ↓
Primitives    first-order  Element · Content · A11y
              second-order Paint · Press · Select · Float
                           Drag · Focus · Field · Layout
     ↓
Atoms         Button · Field · Select · Checkbox · Badge …
     ↓
Molecules     Notice · EmptyState · Stat · DescriptionList …
     ↓
Components    Sidebar · Table · Panel · Dialog · DatePicker …
```

## Map

- **Get started** — [Philosophy](get-started/philosophy.md) · [Installation](get-started/install.md) · [Theming](get-started/theming.md)
- **Foundations** — [Overview](foundations/README.md) · [Color](foundations/color.md) · [Typography](foundations/typography.md) · [Shape](foundations/shape.md) · [Layout](foundations/layout.md) · [Motion](foundations/motion.md)
- **Primitives** — [Overview](primitives/README.md) · first-order [Element](primitives/element.md) · [Content](primitives/content.md) · [A11y](primitives/a11y.md) · second-order [Paint](primitives/paint.md) · [Control](primitives/control.md) · [Press](primitives/press.md) · [Select](primitives/select.md) · [Float](primitives/float.md) · [Drag](primitives/drag.md) · [Focus](primitives/focus.md) · [Field](primitives/field.md) · [Layout](primitives/layout.md)
- **Atoms** — [Overview](atoms/README.md) · [States](atoms/states.md)
- **Playground** — [Overview](/playground) · [Foundations](/playground/foundations/color) · [Primitives](/playground/box) · [Atoms](/playground/button)

The Playground's [Overview](/playground) is an index derived from the samples. Its lists come from the vocabulary, and the numbers in the captions are read from the tokens. The code on a component page is a printout of exactly what is drawn on the screen.

If you want to **use** the system, start with [Installation](get-started/install.md), then read [Philosophy](get-started/philosophy.md) to see why the system looks the way it does. If you want to **understand** the system, follow the [Foundations Overview](foundations/README.md) to see how a value flows from its source to the screen.

## At a glance

- **The product owns compositions.** The package provides Primitives, Atoms, Molecules and Components. A screen-level composition above them is owned by the product app, and becomes a shared API only when the same need keeps recurring across products and its common responsibility is clear.
- **Black does the work.** Even the primary action is black, not blue. This system has no `primaryColor`.
- **One place for the source.** Every color, size and duration is written once, in the source of its system, and components and apps choose roles.
- **Orthogonal axes.** A control picks meaning (accent), visual weight (variant), density (size) and type (fontSize) on separate axes.
- **The build keeps the rules.** eslint, not the docs, enforces the eight rules and accessibility (jsx-a11y), and the package build, the pre-publish checks and CI run those checks every time.

Every contract sentence in the docs has a test that begins its title with the same id, so `pnpm test` matches the two one to one and fails on any contract without a test and any test that points to a contract missing from the docs.

Every `data-testid` planted in the app and the e2e harness stays only while a test looks for it. `check-testids` in `pnpm test` fails on every value that no test's `getByTestId` or `[data-testid=…]` reads and that no table listing the ids reads, so a fixture nobody reads must be deleted or tied to a spec.

## Site contracts

The site (home, docs, Playground, Demo) also has promises that tests keep.

Every route the site declares, that is, every link drawn by the page list, the doc list (`DOC_GROUPS`) and the Playground sidebar, opens without a redirect, draws an h1 in the body (`main`), raises no console error, and does not overflow horizontally at phone width. In the dark theme the same check runs once more on representative routes.

Every link a doc draws works. A doc link reaches a page in the doc list, an anchor reaches an id that exists on that page, and an app link reaches a page that has an h1 and does not change the path.

The five Foundations pages of the Playground (Color · Typography · Shape · Layout · Motion) each draw their title and sections without errors.

The code panel on a component page prints exactly what is drawn now. Copy puts the printed code on the clipboard, edited code moves the controls and the preview if it can be read, and reset returns the controls and the code to their defaults. A select names the component's real default on that value's item (`solid (default)`), and when the default is not one of the choices, the top item says it with that word (`none (default)`). A prop with three choices or fewer is an outlined SegmentControl, so it stands on the same white frame as Select.

An Atom page places a Props table and All combinations below the code. The Props table is drawn with the package's own `Table` and lists, for each prop the page touches, its type (the choices, `boolean`, or `ReactNode` for the spots an example switches on) and its default, and it does not list the props of other elements (the label text). All combinations draws, on the same background as the preview and from the first screen's state, a table that sets every value of the item's two chosen axes against each other, and rows that move one axis at a time; the default is marked `(default)` after its name. The components in the combinations are pictures, so they take neither focus nor pointer (`inert`) and are not read by assistive technology, and a table wider than its column scrolls inside it. Primitive pages have neither.

The Playground Overview has one board for each Atom that has sizes. The left of a board is a table that sets every value of one axis of that Atom (usually variant; for a mark, off and on) against the five sizes, and the right holds the state to draw the table in and the remaining props. The picture is the subject (registry) of that Atom's page, so it is the same as what you see there, and it follows when a prop changes. The state is chosen from default, hover, pressed, focus and disabled, only those the Atom has: a mark has no hover, and Badge and Spinner have no state. Hover, pressed and focus are drawn with the [state preview](atoms/states.md#state-vocabulary), and disabled with `disabled`; pressed also draws hover, as when a pointer presses, and for SegmentControl hover is drawn on an unchosen segment and focus only on the chosen one. If you expand all the states, the same table repeats for each state. The pictures are live: the pointer and keyboard reach them and the marks turn on and off, and each control has a name made of board, value and size. A table wider than its board scrolls inside it, and an Atom too wide to stand the five sizes side by side (SegmentControl) stands the sizes vertically.

The home page is five scenes seen in one scroll. The first scene brings in the kicker, the two title lines, the paragraph and the actions one step at a time with `reveal.load`, and at the end the words of the title's second line spread apart and open a slot. The Switch in the slot changes the page theme. Below it, the wall of real components flows in four staggered columns; the big sentence turns on, one line at a time, to the body ink as it rises toward the middle of the screen; and under a light from above, the Arcfield demo (`/demo/arcfield`) itself rises in the same theme as the page. It is a frame that floats the demo, not a drawn screen, and it is inert so the page's scroll does not catch on it. The scroll effects are view timelines, so they need no JS, and in an environment that reduces motion or a browser without view timelines every scene stands in place from the start.

The side where a sidebar exists (docs, Playground) uses the screen width, with no cap from the frame (`container.content`), and the side margins are `gap.2xl`. The header has the same width, so the brand and the sidebar stand on one axis. A doc's text, tables and code also fill that column to its end, as in the Playground, and a table wider than the column scrolls inside itself. The other pages (home) stand inside `container.content`.

The links of the sidebars and the head of a page carry a badge when the page changed since the checkpoint (the git tag `checkpoint/2026-11-24`). A page that did not exist then is `NEW`; a page that did, and whose own files changed, is `MOD`. The badges come from `app/src/site/changes.json`, which `pnpm changes:sync` writes by comparing the working tree with the tag (work that is not committed yet counts), and a screen reader hears a hidden word ("new", "modified") in place of the badge text. A folded group shows the number of changed pages beside its title, and the header gains a `/changes` link (Changes) as soon as anything changed. That page shows the checkpoint, the Docs and Playground lists with NEW before MOD, the files that belong to no single page, and the subjects of the commits since the checkpoint, and says so when nothing changed.

### Search

Cmd/Ctrl+K or the search button in the header opens a search over the Playground, the Foundations roles and the docs (a plain `/` opens it too when you are not typing). Typing a name or an alias (`modal` → Dialog, `토글` → Switch) lists the matches grouped as Playground, Docs and Foundations roles, Enter goes there, and Escape closes it and returns focus to the element that opened it. The list is built from `PLAYGROUND_NAV`, the registry, `DOC_GROUPS` and the Color roles, so a new part is found without being listed anywhere. An alias points only at a name that exists.
### Preview on the Playground
A component page keeps its controls and preview options in the address. Only the controls that differ from their defaults are written, as `?c=variant:soft,shadow:1` (text is URI-encoded), and the preview options, the background and the like, are written separately as `bg`, `theme`, `w` and `dir`. Opening that address shows the same preview, an unknown key or a value that is not among the choices is ignored, and what is read goes through the same normalisation the code panel reads with, so it can never become a state the code panel could not produce. A change overwrites the address instead of adding history, and the language is not stored, so a link opens in the language of whoever opens it. Copy link puts that address on the clipboard. The preview background is written to the address only when it is chosen on this page or the link carries it, so a saved background preference does not leak into it. Reset clears the options from the address and returns the background to the default, but leaves the saved background preference alone.
With "With imports" on in the code block, Copy puts the package import line above the printed code on the clipboard, and a name the page declares itself (`parts`) is not imported. Off is the default, so Copy then carries only the printed code. The choice is remembered in this browser, and the code on screen and the editor stay plain JSX.
The preview can have a direction of its own (LTR, RTL), a fixed width (fluid, 390, 768) and a theme (page, light, dark), and this changes only the preview; the page keeps its theme and direction. The width puts `max-width` and `container-type: inline-size` on the preview box, so a part that reacts to its container follows that width, and the box draws a `border.base` edge only while a fixed width is on. At the defaults nothing changes. The theme is applied by Surface's `theme`, so the inside of the preview and the Floating it opens follow that mode, but a part drawn in an outer layer takes its direction and theme from the page, and a note beside the toolbar says so whenever the direction or theme is changed.
Pin keeps the current configuration beside the live preview. The pinned one is on the left and the live one on the right (stacked at phone width), a caption under each names the props that differ as `variant: soft → outline`, and the theme is named too when it differs. There is one pin only, Swap exchanges the pinned and the live configuration, and Unpin returns to one preview. The pinned pane is only a picture, so the pointer and keyboard do not reach it. The code block is always the live one, the pin is not kept in the address, and changing the language reopens the page, which drops the pin.

### States and accessibility on the Playground

A sized Atom's page draws its current configuration in each state the Atom has, under All combinations. The state list is the Overview board's (a mark has no hover, and Badge, Progress and Spinner have no strip at all); each cell carries one of the names rest, hover, pressed, focus and disabled, and it is a picture nothing can reach (`inert`, not read by assistive technology). The states are drawn with the same [state preview](atoms/states.md#state-vocabulary) as the Overview, and follow the controls.

Under a component page there is a "Keyboard & roles" panel, folded by default. Open, it lists the roles, names, aria attributes and tab stops of the preview as drawn in one table, and the keys those roles answer to in a second. A name is an approximation read from `aria-labelledby`, `aria-label`, the label and the text in that order; what is `inert`, `aria-hidden` or `hidden`, and layers drawn outside the preview, are left out, and the tables follow the preview when it changes. Keys come from the role, and an entry that writes its own `keys` overrides them. The panel only describes what is drawn and changes nothing.
