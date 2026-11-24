# Pager

A Pager moves through a long list or table that is split into pages. Previous, the page numbers and next stand on one row, and the numbers show as a window with a fixed number of slots. It only lays out and wires and has no look of its own: `Button` and `IconButton` draw the buttons.

## When to use it

- It pages a list whose page count you know. Reading on without end (infinite scroll) or a "show more" button is not its job.
- However many pages there are, it only steps between neighbours. To jump to a far page, put a search or a filter beside it.
- A Select for how many to show and text such as "41–50 of 400" are placed beside it by the app.

## Props

| prop | values | default |
| --- | --- | --- |
| `pages` | The total number of pages, at least 1 | required |
| `page` | The current page (from 1). Given, it is controlled | none |
| `defaultPage` | The page it starts on when uncontrolled | `1` |
| `onPageChange` | Receives the new page when it changes | none |
| `siblings` | How many pages always show on each side of the current one | `1` |
| `boundary` | How many pages always show at each end | `1` |
| `size` | One of `CONTROL_SIZES` | `sm` |
| `shape` | One of `CONTROL_SHAPES` | `rounded` |
| `as` | The element or the router's Link the page links are. With `linkProps` the default is `a` | none |
| `linkProps` | Takes a page number and returns the props of that link | none |
| `label` | The name of the nav | `pagerLabel` of the language catalog |
| `previousLabel` · `nextLabel` | The names of the previous and next buttons | `pagerPrevious` · `pagerNext` of the catalog |
| `pageLabel` | Takes a page number and returns the name of that page's button | `pagerPage` of the catalog |
| `className` · `data-testid` | To the visible box (the nav) | none |

`size` and `shape` use the control ladder and corners as they are. It stands under panels and tables, so the default `shape` is `rounded`.

## The window

The window of numbers has `2 * siblings + 2 * boundary + 3` slots, so the row does not change width while paging. When the page count is no more than that, every page shows. When it is longer, `boundary` pages at each end and the current page with `siblings` on each side show, and a stretch of two or more hidden pages folds into one ellipsis slot. Where only one page would hide, that page's number stands in place of an ellipsis. The current page and both ends always show.

With the defaults (`siblings` 1, `boundary` 1) and 40 pages the window is:

| current page | window |
| --- | --- |
| 1 | 1 2 3 4 5 … 40 |
| 5 | 1 … 4 5 6 … 40 |
| 20 | 1 … 19 20 21 … 40 |
| 36 | 1 … 35 36 37 … 40 |
| 40 | 1 … 36 37 38 39 40 |

The app chooses the window. If the row overflows on a narrow screen, lower `siblings` or `size`. The default window is seven slots at `sm`, plus previous and next, nine in all, which does not fit inside the margins of a 360 px screen. On a phone give `siblings` 0: five slots plus previous and next, seven in all, was checked in a browser to fit in 360 px.

A Pager is a named `nav` holding an `ol` with one `li` per item. Ref and native attributes (`id`, `lang`, `aria-*` and so on) go to the `nav`, and `className` and `data-testid` go to the same `nav`. Previous and next are `IconButton`s, and a page number is a `Button` with text whose slot is at least the control height of `size` wide, so a change in the number of digits does not shake the row. The arrows of previous and next flip in a right-to-left document.

## The current page

Only the current page is `framed`; the others are `ghost`. The current page carries `aria-current="page"`, and there is always exactly one. A `page` outside the list is read as the nearest page inside it.

## The ends

On the first page previous is `disabled`, and on the last page next is, and both stay in the DOM so nothing moves. In link mode an end is a `disabled` button, not a link.

## The value

Give `page` and it is controlled: pressing a page only calls `onPageChange`, and it moves when the parent changes `page`. With `defaultPage` and no `page`, the Pager holds the page itself and calls `onPageChange` each time it moves. Pressing the page it already stands on calls nothing.

```tsx
import { Pager } from "@studio-baeks/paper-ui";
import { useState } from "react";

export function Results({ pages }: { pages: number }) {
  const [page, setPage] = useState(1);
  return <Pager pages={pages} page={page} onPageChange={setPage} />;
}
```

## Links

Given `linkProps`, the page numbers and previous and next become real links. The props `linkProps(page)` returns go to that link, and the element is `as` (`a` when it is not given). Pass a router's Link through `as`; never put a button inside a link or a link inside a button. A link that is pressed also calls `onPageChange`.

```tsx
import { Link } from "react-router-dom";
import { Pager } from "@studio-baeks/paper-ui";

export function Pages({ page, pages }: { page: number; pages: number }) {
  return <Pager pages={pages} page={page} as={Link} linkProps={(n) => ({ to: `?page=${n}` })} />;
}
```

## Under a table

Put it right under a `Table` in a `flush` `Panel`. A flush panel has no inner padding in its body, so wrap the Pager in a `Box` with padding.

```tsx
import { Box, Pager, Panel, Table } from "@studio-baeks/paper-ui";

export function Archive() {
  return (
    <Panel title="Archive" flush>
      <Table aria-label="Archive">
        <Table.Head>
          <Table.Row>
            <Table.Header>Name</Table.Header>
            <Table.Header numeric>Size</Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          <Table.Row>
            <Table.Cell>Notes</Table.Cell>
            <Table.Cell numeric>12</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
      <Box padding="md">
        <Pager pages={40} defaultPage={3} />
      </Box>
    </Panel>
  );
}
```

## Accessibility

The `nav` has a name (`label`, by default `pagerLabel` of the language catalog), and previous and next are named by `previousLabel` and `nextLabel`. A page button shows only its number, so each carries a page name such as "Page 3" ("3쪽" in Korean), which `pageLabel` replaces. The ellipsis slot is `aria-hidden` and is not read.

| element | role | name |
| --- | --- | --- |
| root | `navigation` | `label` |
| previous · next | `button` (`link` in link mode) | `previousLabel` · `nextLabel` |
| page number | `button` (`link` in link mode) | `pageLabel(page)` |
| ellipsis | none, `aria-hidden` | none |

With the keyboard, Tab passes through the controls in order and Enter (for a button Enter or Space) presses one. It is a plain tab order, not a row moved by arrow keys. A `disabled` end leaves the order. The Pager does not announce the changed content after a page turn; an app that needs that puts text with `aria-live` beside it.

## Not included

There are no buttons that jump to the first and last page, no Select for the page size, no text such as "41–50 of 400", no `usePage` hook that ties the URL to the page and no infinite scroll.
