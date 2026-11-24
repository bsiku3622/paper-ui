# Overview

A Molecule is a small arrangement of two to five Atoms or Primitives. Only an arrangement that independent apps have built the same way by hand at least three times comes up, and all it does is lay out, wire props and ids, and say its accessible name. It has no look of its own: it makes no colour, radius, type role or token. The order of the layers is

```text
Foundations → Primitives → Atoms → Molecules → Components
```

The Molecules the package exposes are in the table below, and all of them are experimental.

The Molecules layer was removed once, on 2026-10-08, because the cleanup cost was high and it blurred the real boundary of Shape and typography. This layer answers both reasons with rules. A Molecule has no values of its own, so it cannot blur Shape or typography, and only parts with evidence come in.

## Rules

**1. Admission.** Only what at least two independent apps have built by hand at least three times comes in. The apps, paths and counts are written in the commit body of the CHANGELOG entry. One app's wish list stays in the app.

**2. No values of its own.** A Molecule's `.css.ts` holds layout only (display, grid and flex structure, minmax, truncation, alignment) through `layered("components")`, with numbers and lengths from `tokens`. It never reads `tokens.color`. Faces, lines, ink and tones come from the props of `Paint`, `Surface`, `Text`, `Icon` and `Button` and from the recipes in `primitives/paint/recipes.css.ts`. A new colour class, if truly needed, goes into that file, never into the Molecule. A new token, radius or type role is a Foundation or Atom change and goes to the owner.

**3. One-way imports.** A Molecule imports from `tokens` (the barrel only), `internal`, `primitives`, `atoms` and its own folder. It may import another Molecule or one Component only where that part's docs say so. Atoms and Primitives never import a Molecule; Components may.

**4. Props are the styling API.** First the props of the Primitive or Atom, passed through, then a small named axis (`tone`, `size`, `orientation`, `layout`, `level`). Tones are `Status` plus `neutral`; sizes are a subset of `CONTROL_SIZES` or one new vocabulary, never a new ladder. There is no `style`; `className` and `data-testid` go to the visible box, ref and native attributes to the element that carries the meaning.

**5. Compose, do not reinvent.** Anatomy comes as slots and links come through `as` (a link that looks like a button is `<Button as={Link}>`). A button is never put inside a link, a second list is never drawn, and a focus ring or a press state is never defined again.

**6. State is at most one.** One controlled or uncontrolled value through `useControllableState`. No fetching, no routing, no storage.

**7. The accessibility contract is part of the part.** Every Molecule documents its role, the source of its name and its keyboard behaviour in the "Accessibility" section of its docs, and has tests whose titles start with its contract ids. The words a part speaks come from the catalog in `internal/messages.ts` (English and Korean) through `useMessages()`, with a prop to override them, as `Dialog`'s `close` does.

**8. Domain-free.** No app words (job, file, printer, deploy) in names, props, docs examples or Playground subjects. Examples use neutral data in Korean and English.

**9. Naming.** Plain nouns. Not `Alert`, `Card`, `TextField` or `SearchField`: they were removed before and they overlap `Paint`, `Surface` and `FormField`.

**10. Dogfood.** The site uses its own Molecules.

**11. Graduation.** A Molecule starts as experimental in the CHANGELOG. If two later apps keep passing the same override, it is a missing prop. If it starts to collect behaviour such as roving or an overlay, it is promoted to Components and not grown in place.

Every Molecule in the inventory is exported from the `.` entry, is in `INVENTORY.molecules`, and has a Playground entry, one page in this folder and a harness case.

## Parts

| Molecule | What it does | Docs |
| --- | --- | --- |
| Notice | An inline message of a tone icon, text and an action on a soft face | [Notice](notice.md) |
| EmptyState | What to show when there is nothing: an icon, title, description and one action gathered in the centre | [EmptyState](empty-state.md) |
| Stat | One labelled figure; several in a `Stat.Group` | [Stat](stat.md) |
| DescriptionList | Read-only label and value pairs of a record | [DescriptionList](description-list.md) |
| PageHeader | The head of a screen or a section: back, eyebrow, title, description, meta and actions | [PageHeader](page-header.md) |
| SettingRow | A row with the name (and description) at the start and the control that decides at the end, and `SettingRow.List`, which stacks rows with lines | [SettingRow](setting-row.md) |
| Pager | Previous, page numbers and next in a window of a fixed width, to page a list | [Pager](pager.md) |
| Avatar | The initials of a name or a picture in a control-sized square, with an `Avatar.Group` that folds the overflow into one chip | [Avatar](avatar.md) |
| ConfirmDialog | A yes/no confirmation on `Dialog` with a pending state, a failure line and a danger tone | [ConfirmDialog](confirm-dialog.md) |

## Molecule or Component?

| Question | Molecule | Component |
| --- | --- | --- |
| Does it need `RovingFocus`, `Floating`, `Portal`, a timer, a queue or a collection? | No | Yes |
| Is all it does laying out and wiring? | Yes | No |
| Does it own focus and overlay behaviour? | No | Yes |

The border case is a Molecule that composes a Component. Such a part says in its own docs which Component it imports.

## A Molecule, or just compose it in your app?

An arrangement that one app uses twice is composed in that app. It becomes a Molecule when independent apps have built the same arrangement by hand more than three times. When a prop is missing, do not override: ask for the prop. When two apps pass the same override, that is the missing prop.

## Spoken text

The words a Molecule says come from the catalog the `locale` of `PaperProvider` picks, and the Provider's `messages` override it key by key. The keys are `PaperMessages`, listed in [Primitives](../primitives/README.md#theme-and-language); the ones Molecules use are `notice*` (Notice), `pager*` (Pager), `avatarMore` (Avatar.Group) and `confirm*` (ConfirmDialog). The `toast*` keys belong to Toast, a Component, and its docs page documents them. The placeholders `{page}` and `{count}` are filled by `formatMessage`, which fills strings only. Each part has a prop that overrides its words (for example Notice's `toneLabel`).
