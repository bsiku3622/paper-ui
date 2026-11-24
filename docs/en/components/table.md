# Table

Table is the data-table Component. It stands on the native `<table>`, so the semantics, `colSpan` and column sizing stay the browser's, and `Table.Head`, `Table.Body`, `Table.Row`, `Table.Header` and `Table.Cell` are laid out in the JSX as the structure they draw. There is no helper that takes `columns` and `rows` and builds the table, and there is no pagination, no selection-checkbox column and no filtering: apps compose those from this part. A card list for a narrow screen is the app's job too; only `hideBelow`, which drops a column, is given.

| Part | Element | Main props | Default |
| --- | --- | --- | --- |
| Table | a `<table>` in a scroll box | density · inset · stickyHeader · maxHeight | density regular |
| Table.Head · Table.Body | `<thead>` · `<tbody>` | native attributes | — |
| Table.Row | `<tr>` | selected · hoverable | neither |
| Table.Header | `<th>` | numeric · sort · onSort · scope · width · minWidth · maxWidth · hideBelow | scope col |
| Table.Cell | `<td>` | numeric · truncate · width · minWidth · maxWidth · hideBelow | — |

```tsx
import { Badge, Table } from "@studio-baeks/paper-ui";

export function History({ jobs }: { jobs: { id: string; file: string; started: string; time: string }[] }) {
  return (
    <Table aria-label="Print history" inset="lg">
      <Table.Head>
        <Table.Row>
          <Table.Header minWidth="md">File</Table.Header>
          <Table.Header>Result</Table.Header>
          <Table.Header numeric>Started</Table.Header>
          <Table.Header numeric>Print time</Table.Header>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        {jobs.map((job) => (
          <Table.Row key={job.id}>
            <Table.Cell truncate>{job.file}</Table.Cell>
            <Table.Cell><Badge size="xs" accent="success" dot>Completed</Badge></Table.Cell>
            <Table.Cell numeric>{job.started}</Table.Cell>
            <Table.Cell numeric>{job.time}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table>
  );
}
```

## Structure

`Table.Head`, `Table.Body`, `Table.Row`, `Table.Header` and `Table.Cell` are `thead`, `tbody`, `tr`, `th` and `td`, and take native attributes as they are. The `scope` of `Table.Header` is `col` by default; give `scope="row"` to the cell of a body row that names the row. A row header is not dimmed like a column header: it takes the body's text colour at medium weight. The app names the table with `aria-label` or `aria-labelledby`. There is no `<caption>` or `<tfoot>` part yet.

`ref` and native attributes (`id`, `aria-*` and so on) go to the `<table>`, and `className`, `style` and `data-testid` go to the visible box, which is the scroll box around the table (as in [the Atom contract](../atoms/README.md)).

## Look

A header cell is body size, medium weight, `ink.secondary` and does not wrap. A header has to be read to use the table, so it does not take the receding `ink.tertiary`. One `border.base` line runs under the header and between the rows, and none after the last row. There is no header face, no zebra and no vertical line, and cells sit at the vertical middle. The text is the body role, and the cells' left and right padding is `md`.

`numeric` on `Table.Header` and `Table.Cell` ends the alignment of the cell, sets digits to one width (`tabular-nums`) and stops wrapping. To align a column, give it to the header and to its cells. There is deliberately no other alignment axis.

## Space

`density` sets the cells' block padding: `xs` for `compact`, `sm` for `regular`, `md` for `comfortable`. A row of one line of body text is then 28, 36 or 44 tall. Density is a different axis from control `size`, so it does not move together with the size of a Button. The vocabulary is `DENSITIES` and `Density` from `/tokens`.

The first and last cell of a row read their outer padding from one CSS variable, and `md` when it is not set. Give `inset` (a space step) and the table sets that variable: when the table sits in a panel it fills to the edge, give the panel's inner padding step so the table's text lines up with it. The variable can also be set outside the table, so a parent part that announces the same inset needs no `inset` on the table.

## Rows

`selected` on `Table.Row` announces `aria-selected` and paints the selected face (the light layer of `interaction.selected`). Leave it out and there is no `aria-selected`; `selected={false}` gives `aria-selected="false"`. `hoverable` lays the hover layer on the row under the pointer and gives the pointer cursor. Give it only to a table whose rows do something when pressed. A row is not a Tab stop itself, so to do the same from the keyboard put a link or a button in a cell. Under `prefers-contrast: more` a selected row is outlined in one `ink.primary` line. A `tr` cannot take a shadow, so each cell draws it: every cell draws the top and bottom lines and only the first cell adds its inline-start side and the last its inline-end side, so there are no dividers between cells, and in right-to-left text the two ends flip, and under forced colors the selected row is drawn in the system highlight colours.

## Sorting

Give `Table.Header` an `onSort` and its content becomes a button with a direction arrow after it (up for `ascending`, down for `descending`, up and down for none or `none`). The `aria-sort` of the `<th>` follows `sort`, and a sortable column with no `sort` is `none`. Pressing only calls `onSort()`; the app decides which way to turn and passes the new `sort`. The button's name is the column's name, and `aria-sort` reads out the current direction. With `sort` and no `onSort` there is the arrow and `aria-sort` and no button. The text of a sorted (`ascending` or `descending`) column is `ink.primary`, with or without `onSort`.

```tsx
import { useState } from "react";
import { Table, type TableSort } from "@studio-baeks/paper-ui";

export function SortableHeader() {
  const [sort, setSort] = useState<TableSort>("descending");
  return (
    <Table aria-label="History">
      <Table.Head>
        <Table.Row>
          <Table.Header numeric sort={sort} onSort={() => setSort(sort === "ascending" ? "descending" : "ascending")}>Started</Table.Header>
        </Table.Row>
      </Table.Head>
    </Table>
  );
}
```

## Truncating and narrow screens

`truncate` on `Table.Cell` cuts the cell's text to one line with an ellipsis. In a native table a cell can only be cut once its column has a width, so the column of a truncating cell takes the room the other columns leave. Give that column a floor or a width on its header with `minWidth`, `width` or `maxWidth` (a Box size name or a CSS length). When the table gets narrower than that floor plus the other columns, it scrolls sideways in its box. Because of this constraint there is no `layout` prop. The app tells the full text of a cut cell with `title` or the like.

When the table is wider than its box or taller than `maxHeight`, the scroll box scrolls sideways or vertically, and only then is it a Tab stop the keyboard reaches and the arrow keys move. When nothing overflows it is not a Tab stop. Only a keyboard focus draws Paper's focus ring on the box (an outline in the focus colour, `Highlight` under forced colors), never a mouse press. `Table.Header` and `Table.Cell` take `hideBelow` (a breakpoint name) and drop the cell in a window narrower than that width. To drop a column, give it to the header and to its cells. Showing a card list on a narrow screen is the app's job.

A box that is a Tab stop becomes a `region` with the same name when the table has an `aria-label` or `aria-labelledby`: the `aria-label` as it is, and the `aria-labelledby` pointing at the same id. The table keeps its own `aria-*` name on the `<table>` too. A table with no name leaves the box as an unnamed Tab stop with no `role`, so give a table that can overflow a name. The overflow is measured the same way as [Scroll](../primitives/a11y.md#scroll)'s `useOverflowing`.

## Sticky header

`stickyHeader` pins the header cells to the top of the box (the `sticky` tier) and covers the rows that pass under them with the `bg.raised` face. It sticks to the scroll box, so the box needs a height limit: give `maxHeight` (a Box height name or a CSS length) with it. The face is `bg.raised`, so put the table on a raised surface.

```tsx
<Table aria-label="Stock" stickyHeader maxHeight="md">
  {/* … */}
</Table>
```
