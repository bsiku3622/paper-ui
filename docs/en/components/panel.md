# Panel

Panel is a card with a header bar and a body. It is the first surface of a page, the first one set on the ground, so it stands as a `raised` face with `md` corners and holds one job (temperatures, a camera, a history) in one place. It has no tabs, no footer and no fill-the-height mode; an app fills a height with `className`.

| prop | value | default |
| --- | --- | --- |
| `title` | The title. It names the panel | none |
| `titleAs` | The title's element: `h2` · `h3` · `h4` · `h5` · `h6` · `p` · `div` | `h2` |
| `icon` | A picture before the title (`ink.secondary`) | none |
| `actions` | What sits at the end of the header | none |
| `collapsible` · `open` · `defaultOpen` · `onOpenChange` | Folding, the same shape as `Sidebar.Group`. Needs a `title` | not foldable, open |
| `flush` | Takes the body's inner padding away | no |
| `shadow` · `border` | Passed to the Surface as they are | neither |

```tsx
import { Badge, Button, Icon, Panel, Table } from "@studio-baeks/paper-ui";

export function Temperatures() {
  return (
    <Panel
      title="Temperatures"
      icon={<Icon><path d="M14 14.8V4a2 2 0 1 0-4 0v10.8a4 4 0 1 0 4 0z" /></Icon>}
      actions={<Button size="sm" variant="ghost">Presets</Button>}
      collapsible
      flush
    >
      <Table aria-label="Temperatures">
        <Table.Head>
          <Table.Row>
            <Table.Header>Name</Table.Header>
            <Table.Header numeric>Current</Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          <Table.Row>
            <Table.Header scope="row">Hotend</Table.Header>
            <Table.Cell numeric>215.4°C <Badge size="xs">heating</Badge></Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    </Panel>
  );
}
```

## Structure

The root is a `<section>` and the title is its name (`aria-labelledby`). The title is the element `titleAs` picks, `h2` by default, because that is the first level under a page title that is an `h1`. A panel set inside another panel, or under a lower heading, takes `titleAs` to match. With neither a title nor `actions` there is no header at all, only the body; give the panel its name with `aria-label` then. `icon` sits before the title and `actions` at the end of the bar.

The face is a Surface with `fill="raised"` and `radius="md"`, and what is inside is clipped to its corners. `shadow` and `border` go to the Surface as they are. Both are off by default: in dark a raised surface stands by its face alone, and an app that wants a shadow or an edge in light gives it. `ref`, native attributes, `className`, `style` and `data-testid` all go to the `<section>`.

Under forced colors the raised face and the shadow are gone, so a Panel without `border` keeps its edge as a 1px solid border (CanvasText). A Panel given a `border` uses that border as it is.

## Header

The header is at least as high as a control `sm` plus `sm` above and below (52), with an inline inset of `lg` (16). The title is the `subheading` role and shortens to one line. `actions` at the end wrap under the title when there is no room. One `border.base` line runs under the header only while the body shows; folded, the line is gone too. Below `md`, the header's block padding grows to `sm`, so a wrapped row has the same air.

## Folding

`collapsible` adds a small (xs) ghost icon button at the end of the header that folds the body. It is the same button as `Sidebar.Group`'s: its name is the title (`aria-labelledby`), `aria-expanded` and `aria-controls` join it to the body, and its chevron turns to the end side (the other way in RTL) when folded. A title is required, and there is a development error without one. `open`, `defaultOpen` (open by default) and `onOpenChange` make it controlled or uncontrolled. A folded body is `hidden`: it leaves the tab order and the accessibility tree but stays in the DOM, so what is inside keeps its state (scroll, input, video). Remembering the folded state is the app's job: take `onOpenChange`, store it, and hand it back through `defaultOpen` or `open`.

## Body

The body has the header's inner padding (`lg`) and its children stand in a column `lg` apart. `flush` takes both away so a child reaches the edges, for a table, a list or a picture that runs edge to edge.

A `flush` body sets the outer-inset variable [Table](table.md) reads (the one `inset` sets) to the panel's inner padding (`lg`). A `Table` in a `flush` panel therefore lines the text of its first and last cell up with the header's text without an `inset`: the table's rules go to the edge and only the text follows the title.
