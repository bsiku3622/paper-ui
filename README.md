# paper-ui

A design system for complex web apps. White and black carry the structure; colour appears only where it means something.

```
White and black are the whole base — their harmony is the skeleton of every
screen. Colour (blue · green · amber · red) shows up only where it carries
meaning: status, focus, links. Status colours fill a surface only when the surface is the status, like an error button; black is the everyday fill.

Quiet like ChatGPT (pale surfaces, near-invisible borders), dense enough for
Atlassian, finished like SwiftUI.
```

The seven principles behind every visual decision: **[docs/get-started/philosophy.md](docs/get-started/philosophy.md)**.

The docs, the Playground and a live demo: **<https://paper-ui.studiobaeks.com>**.

- **Primitive and Atom foundation.** The package currently stops at composable layout
  primitives and single-purpose controls. Page-level compositions stay in the consuming app
  until repeated product use gives them a clear, shared shape.
- **Black is the workhorse.** Primary actions are black, not blue — a blue button
  on every screen stops being a point. Colour stays small.
- **No `primaryColor`.** A brand has no colour to pick here; the identity is
  white, black, and whitespace. The provider picks the theme
  (`light` · `dark` · `system`) and, when asked, the page's language.
- **Core constraints and accessibility checks**, enforced by eslint.

## Structure

The system stacks in three parts, and the docs and the playground are organised the same way.

<!-- generated:inventory.en -->
<!-- 이 블록은 생성됩니다 — pnpm docs:sync -->
| Part | Count | Exports |
| --- | --- | --- |
| Foundations | 5 systems | `Color · Typography · Shape · Layout · Motion` — the first order; Line, Control, Elevation and State are built from them |
| Primitives, first order | Element 1 | `Box` |
|  | Content 2 | `Text · Icon` |
|  | A11y 5 | `FocusScope · VisuallyHidden · Scroll · Portal · LiveRegion` |
| Primitives, second order | Paint 2 | `Surface · Paint` |
|  | Control 1 | `Control` |
|  | Press 2 | `Pressable · FileTrigger` |
|  | Select 2 | `Selectable · SelectableGroup` |
|  | Float 1 | `Floating` |
|  | Drag 3 | `Draggable · Droppable · FileDrop` |
|  | Focus 1 | `RovingFocus` |
|  | Field 1 | `FormField` |
|  | Layout 3 | `Stack · Inline · Grid` |
| Atoms | 17 | `Button · IconButton · Field · Textarea · Select · Checkbox · Switch · Radio · Label · Badge · Spinner · Divider · Link · Marker · SegmentControl · Slider · Progress` |
| Molecules | 9 | `Notice · EmptyState · Stat · DescriptionList · PageHeader · SettingRow · Pager · Avatar · ConfirmDialog` |
| Components | 13 | `Sidebar · Calendar · DatePicker · RangeCalendar · DateRangePicker · Table · Panel · Dialog · Tabs · Toolbar · Toast · Menu · Tooltip` |
<!-- /generated:inventory.en -->

Atoms are built on the Primitives and on shared recipes: each stands on the Primitives that give it its element, its press or selection and its field relations, and takes its colour from the Paint primitives.

The theme is one attribute, `<html data-pui-theme>`, and one store per document. `PaperProvider` keeps the user's choice under `storageKey` (`pui-theme` by default), `themeBootScript` from `@studio-baeks/paper-ui/theme-boot` applies it before the first paint, and a subtree takes its own mode through `<Surface theme="light | dark | inverse">`.

Every Foundations system writes its numbers once, in its source, and exposes roles that select from it: [docs/foundations](docs/foundations/README.md). Product-specific compositions are owned by consuming applications. The package exposes three kinds of names: components and hooks (Primitives, Atoms, Molecules and Components), `tokens` with its role
rules, and the vocabulary, one constant and one type for each axis (`Accent`, `Variant`, `SurfaceFill`, `Space` …).
`<Box as="…">` remains the typed route to semantic HTML when an application needs it.

## Running

```bash
cd workspace
pnpm install
pnpm dev          # site, playground, docs and the demo screen
pnpm dev:demos    # the eight demo apps on port 5310; the site's dev server shows them under /demos/
pnpm check        # lint, typecheck, unit tests and the contract check: the fast loop while working
pnpm verify       # check, then the package and app builds, the tarball smoke, then e2e: what prepublish runs (CI splits e2e by browser)
pnpm typecheck
pnpm lint
pnpm test         # unit tests and the contract check (every docs contract has its test)
pnpm test:e2e     # e2e on computed values: six projects across Chromium, Firefox and WebKit
pnpm smoke:dist   # packs the package and runs React 19 and React 18.2 consumers against the tarball
pnpm api:update   # rewrites api/surface.json after an intended change to an exported name
```

`pnpm build` puts the site and the demo apps into one static folder, `workspace/app/dist`, with the demos under `demos/`
and the repository's `vercel.json` builds it on Vercel with the rewrites a static host needs.

`pnpm test:e2e` starts its own two servers: the app on port 41731 and the test harness
(`workspace/fixtures/harness`) on 41732. Both run with `--strictPort` and are never reused,
so the run fails when another process holds either port instead of testing that process.
Set `E2E_APP_PORT` or `E2E_HARNESS_PORT` to move them. Firefox and WebKit come from
`pnpm exec playwright install firefox webkit`.

## Versioning

Versions follow semver, and the first release is 0.1.0. While the package is 0.x, removing or renaming an exported name raises the minor version and adding one raises the patch; from 1.0 on they raise the major and the minor. `workspace/packages/paper-ui/api/surface.json` records every name the four entries export, the token paths, the CSS variables and the cascade layers. `api.test.ts` computes the same record from the source, so a change to the public surface shows up as a diff of that file, and `pnpm api:update` rewrites it. A released version's record (`api/released/<version>.json`, written at publish time) never changes: the command refuses, and a new version needs the bump its changes call for and a `## <version>` heading in `workspace/packages/paper-ui/CHANGELOG.md`.

## Author

Jaewon Baek (백재원)

- GitHub: [@bsiku3622](https://github.com/bsiku3622)
- Instagram: [@_baek.jw](https://www.instagram.com/_baek.jw/)
- Email: [jaewon@bsiku.dev](mailto:jaewon@bsiku.dev)

## Licence

MIT © Jaewon Baek
