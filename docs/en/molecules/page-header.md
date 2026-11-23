# PageHeader

A PageHeader is the head of a screen. It is made of an optional back slot and eyebrow, a title, a one-line description, a meta row and the page-wide actions at the end, and it replaces the hand-built page title row and section title row. `level="section"` is the same part one step down. It only lays out and wires, and has no look of its own: the type roles and inks are `Text`'s.

## When to use it

- The head inside a face is [Panel](../components/panel.md). A `Panel` head sits inside a face; `PageHeader level="section"` sits on the ground.
- The site's own page head is not this part. The site's `PageHeader` is a piece of the site with its own size and badge.
- Breadcrumbs are not a part. The `eyebrow` line is their place, and the app decides what goes in it.
- Tabs under the header, a sticky mode and a `display` size are not included.

## Props

| prop | values | default |
| --- | --- | --- |
| `title` | The title (required) | |
| `description` | One line under the title. `body`, secondary | none |
| `eyebrow` | One line above the title. `caption`, secondary | none |
| `meta` | A row under the description (badges, timestamps). `caption`, secondary | none |
| `actions` | The screen's buttons. They sit at the end and drop below the left block when narrow | none |
| `back` | The top slot, usually `<Button as={Link} variant="ghost" size="xs" shape="rounded">` | none |
| `level` | `page` · `section` (`HEADER_LEVELS`) | `page` |
| `titleAs` | `h1` to `h6` · `p` · `div` | `h1` for `page`, `h2` for `section` |
| `className` · `data-testid` | To the root | none |

```tsx
import { Button, Inline, PageHeader } from "@studio-baeks/paper-ui";

export function Library() {
  return (
    <PageHeader
      back={<Button as="a" href="/" variant="ghost" size="xs" shape="rounded">Home</Button>}
      eyebrow="Library"
      title="Saved writing"
      description="Everything you have saved so far, in one place."
      meta={<span>Updated today</span>}
      actions={<Inline gap="sm"><Button variant="hairline" shape="rounded">Export</Button><Button shape="rounded">New</Button></Inline>}
    />
  );
}
```

## Look

`page` draws the title in the `title` role (24, 600) and `section` in the `heading` role (20, 600). Every title role is 600, so there is no `display` size. The description is `body` and secondary (`lead` is for reading text). The eyebrow and the meta are `caption` and secondary. The root is a `header` for `page` and a `div` for `section`, and neither carries a landmark role of its own.

The DOM order is the reading order: back, eyebrow, title, description, meta, then the actions. That the actions sit at the end is the layout's doing, so the tab order runs from the back slot to the actions. A slot that is not given draws nothing.

At `md` and below the actions drop to a row beneath the left block and no sideways scroll appears. It uses the same `narrow` condition as the head of a `Panel`.

Ref and native attributes (`id`, `lang`, `aria-*` and so on) go to the root, and `className` and `data-testid` go to the same root. The root is both the visible box and the element that carries the meaning.

## Accessibility

There is exactly one heading element, and `titleAs` chooses it. The visual size comes from `level` and the document outline from `titleAs`, so the two move apart. A page with one `page` head and several `section` heads gets an `h1` and `h2`s; other steps on the same page are set with `titleAs`. `back` is the app's link, and the part makes none. The name comes from the title text, and the keyboard behaviour is that of the controls in `back` and `actions`.

## Not included

A breadcrumb part (`eyebrow` is its place), tabs under the title, a sticky mode and a `display` size are not included.
