# EmptyState

EmptyState is what you put in place of a list, panel or screen when there is nothing to show. An icon, a title, a description and one action gather in the centre, and it replaces the hand-built empty screen. It only lays out and wires, and has no look of its own.

## When to use it

- A message that tells the user something happened is a [Notice](notice.md). An EmptyState shows a state of being empty, not an event.
- Loading or failing is not being empty, so use `Spinner`, `Progress` or a Notice.
- A table has no place for the empty case. As in the example below, put it in one cell that spans the row, with `size="sm"`.

## Props

| prop | values | default |
| --- | --- | --- |
| `title` | The title. Required | none |
| `description` | A description under the title | none |
| `icon` | A picture above the title. Give an `<Icon>` | none |
| `action` | The action at the bottom. One `<Button>` | none |
| `size` | `sm` · `md` (`EMPTY_STATE_SIZES`) | `md` |
| `titleAs` | The title's element: `h2` · `h3` · `h4` · `h5` · `h6` · `p` · `div` | `p` |
| `className` · `data-testid` | To the visible box (the root) | none |

```tsx
import { Button, EmptyState, Icon, Panel } from "@studio-baeks/paper-ui";

export function Drafts({ create }: { create: () => void }) {
  return (
    <Panel title="Drafts">
      <EmptyState
        icon={<Icon><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5" /></Icon>}
        title="No drafts yet"
        description="A draft you start shows up here until you publish it."
        action={<Button size="sm" onClick={create}>New draft</Button>}
      />
    </Panel>
  );
}
```

## Look

It has no face, no line and no shadow. Text colour comes only from the ink of `Text` and `Icon`, and the part chooses no colour of its own.

## Sizes

There are only two sizes. `md` gathers things in the centre with `xl` padding above and below and a gap of `sm`; the icon is the `subheading` size, the title is `subheading`, the description is `body`, and the icon and description are `ink.secondary`. `sm` is for a single line inside a panel body or a table cell, so its padding is `md` and its gap `xs`; the icon, title and description are all `caption` (the title strong) and all `ink.secondary`. This is text the user reads to understand the screen, so tertiary text colour is not used at either size.

Inside a panel it is as in the example above; inside a table it is put in one cell stretched across every column.

```tsx
import { EmptyState, Table } from "@studio-baeks/paper-ui";

export function Entries() {
  return (
    <Table aria-label="Entries">
      <Table.Head>
        <Table.Row>
          <Table.Header>Name</Table.Header>
          <Table.Header>State</Table.Header>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        <Table.Row>
          <Table.Cell colSpan={2}>
            <EmptyState size="sm" title="No entries" description="Nothing matches this filter." />
          </Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  );
}
```

The `icon`, `description` and `action` are drawn only when given, in the order icon, title, description, action. The icon cell is hidden from assistive technology, and an `Icon` inside it is drawn at the icon size that fits the size unless it is given its own size. The `action` is an ordinary `Button` and is in the tab order.

Ref and native attributes (`id`, `lang`, `aria-*` and so on) go to the root `div`, and `className` and `data-testid` go to the same root. The root is both the visible box and the element that carries the meaning.

## Accessibility

An EmptyState has no role and no live region, because being empty is a state and not an event. The title is a `p` by default: the part does not mint a heading level, and an app that wants one chooses `h2` to `h6` itself with `titleAs`. The icon is decorative and hidden.

When a list becomes empty after a search or a filter, announcing that result is the app's job: wrap the list in `role="status"` or call `announce()`.

## Not included

There is no illustration slot, no slot for the empty case of a table and no live behaviour.
