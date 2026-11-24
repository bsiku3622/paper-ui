# Overview

Paper UI is a design system for complex web apps. Its skeleton is pure white and black, and color is added, in small amounts, only where it carries meaning. It combines Atlassian's density, shadcn's restrained neutrals, ChatGPT's quietness and SwiftUI's tidy finish into one grain.

The system is built in five layers. **Foundations** decide every value on the screen. **Primitives** use those values to make the bases (first-order) and the pieces that add one ability to Box (second-order). **Atoms** are controls that do one job on top of them. **Molecules** are small arrangements of a few Atoms, and **Components** are finished parts that only mean something as a set. The docs and the Playground are divided in the same order.

```text
Foundations   Color → Typography → Shape → Layout → Motion
     ↓
Primitives    first-order  Element · Content · A11y
              second-order Paint · Control · Press · Select · Float
                           Drag · Focus · Field · Layout
     ↓
Atoms         Button · Field · Select · Checkbox · Badge …
     ↓
Molecules     Notice · EmptyState · Stat · DescriptionList …
     ↓
Components    Sidebar · Table · Panel · Dialog · DatePicker …
```

## Where to start

The order to read in depends on why you came.

- **If you are using Paper in an app**, install the package with [Installation](get-started/install.md), find the part you need in [Choosing a part](guides/choosing.md), and build the frame of the screen with [App layout](guides/app-layout.md). When you build forms and tables, [Forms](guides/forms.md) and [Data tables](guides/data-tables.md) follow.
- **If you want to understand the system**, read [Philosophy](get-started/philosophy.md) to see why it looks the way it does, then follow the [Foundations Overview](foundations/README.md) to see how a value flows from its source to the screen.
- **If you are changing Paper itself**, read the promises that tests keep in [Site contracts](project/site-contracts.md), and see [Verification](get-started/install.md#verification) for the checks to run after a change.

## Map

- **Get started** — [Philosophy](get-started/philosophy.md) · [Installation](get-started/install.md) · [Theming](get-started/theming.md) · [Accessibility](get-started/accessibility.md) · [Migrating](get-started/migrating.md)
- **Guides** — [Choosing a part](guides/choosing.md) · [Forms](guides/forms.md) · [App layout](guides/app-layout.md) · [Data tables](guides/data-tables.md)
- **Foundations** — [Overview](foundations/README.md) · [Color](foundations/color.md) · [Typography](foundations/typography.md) · [Shape](foundations/shape.md) · [Layout](foundations/layout.md) · [Motion](foundations/motion.md)
- **Primitives** — [Overview](primitives/README.md) · first-order [Element](primitives/element.md) · [Content](primitives/content.md) · [A11y](primitives/a11y.md) · second-order [Paint](primitives/paint.md) · [Control](primitives/control.md) · [Press](primitives/press.md) · [Select](primitives/select.md) · [Float](primitives/float.md) · [Drag](primitives/drag.md) · [Focus](primitives/focus.md) · [Field](primitives/field.md) · [Layout](primitives/layout.md)
- **Atoms** — [Overview](atoms/README.md) · [States](atoms/states.md)
- **Molecules** — [Overview](molecules/README.md) · [Notice](molecules/notice.md) · [EmptyState](molecules/empty-state.md) · [Stat](molecules/stat.md) · [DescriptionList](molecules/description-list.md) · [PageHeader](molecules/page-header.md) · [SettingRow](molecules/setting-row.md) · [Pager](molecules/pager.md) · [Avatar](molecules/avatar.md) · [ConfirmDialog](molecules/confirm-dialog.md)
- **Components** — [Overview](components/README.md) · [Sidebar](components/sidebar.md) · [Calendar · DatePicker](components/date-picker.md) · [Table](components/table.md) · [Panel](components/panel.md) · [Dialog](components/dialog.md) · [Tabs](components/tabs.md) · [Toolbar](components/toolbar.md) · [Toast](components/toast.md)
- **Project** — [Site contracts](project/site-contracts.md)
- **Playground** — [Overview](/playground) · [Foundations](/playground/foundations/color) · [Primitives](/playground/box) · [Atoms](/playground/button)

The Playground's [Overview](/playground) is an index derived from the samples. Its lists come from the vocabulary, and the numbers in the captions are read from the tokens. The code on a component page is a printout of exactly what is drawn on the screen.

## At a glance

- **The product owns compositions.** The package provides Primitives, Atoms, Molecules and Components. A screen-level composition above them is owned by the product app, and becomes a shared API only when the same need keeps recurring across products and its common responsibility is clear.
- **Black does the work.** Even the primary action is black, not blue. This system has no `primaryColor`.
- **One place for the source.** Every color, size and duration is written once, in the source of its system, and components and apps choose roles.
- **Orthogonal axes.** A control picks meaning (accent), visual weight (variant), density (size) and type (fontSize) on separate axes.
- **The build keeps the rules.** eslint, not the docs, enforces the eight rules and accessibility (jsx-a11y), and the package build, the pre-publish checks and CI run those checks every time.

Every contract sentence in the docs has a test that begins its title with the same id, so `pnpm test` matches the two one to one and fails on any contract without a test and any test that points to a contract missing from the docs.

Every `data-testid` planted in the app and the e2e harness stays only while a test looks for it. `check-testids` in `pnpm test` fails on every value that no test's `getByTestId` or `[data-testid=…]` reads and that no table listing the ids reads, so a fixture nobody reads must be deleted or tied to a spec.

The promises the site keeps with tests (home, docs, Playground, Demo) are collected in [Site contracts](project/site-contracts.md).
