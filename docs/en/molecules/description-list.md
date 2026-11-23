# DescriptionList

A DescriptionList is a read-only record of labels and values. It replaces the hand-built key and value rows of detail panes, fact lists and metadata. It only lays out and wires, and has no look of its own: the text is drawn by `Text` and the lines by `lineRule`.

## When to use it

- To show one large figure like a headline, use Stat. A DescriptionList is the several facts of one record.
- For rows that repeat in the same shape and are read against each other, use [Table](../components/table.md). The rows of a DescriptionList each have a different label.
- To let the user change a value, use `FormField` and an input Atom. A DescriptionList is read-only.

## Props

DescriptionList

| prop | values | default |
| --- | --- | --- |
| `layout` | `rows` · `grid` (`DESCRIPTION_LAYOUTS`) | `rows` |
| `dividers` | a hairline between rows; used by `rows` only | `true` |
| `labelWidth` | the label column of `rows`; a `Dimension` | `sm` (108) |
| `min` | the narrowest a cell of `grid` may be; a `Dimension` | `md` (160) |
| `children` | `DescriptionList.Item`s | |
| `className` · `data-testid` | the visible box (the root `dl`) | none |

DescriptionList.Item

| prop | values | default |
| --- | --- | --- |
| `label` | the label | |
| `children` | the value | |
| `mono` | the value in the mono family | `false` |
| `numeric` | tabular figures in the value | `false` |
| `truncate` | the value on one line with an ellipsis | `false` |
| `className` · `data-testid` | the visible box (the `div`) | none |

There is no `items` prop that takes an array: it would be a second way to say one thing, so the items are only written as children.

```tsx
import { DescriptionList, Panel } from "@studio-baeks/paper-ui";

export function Details() {
  return (
    <Panel title="Details">
      <DescriptionList>
        <DescriptionList.Item label="Name">Quarterly report</DescriptionList.Item>
        <DescriptionList.Item label="Identifier" mono truncate>3f9a62c1-7be4-4c10-9d15-0a2b8e4cf7d1</DescriptionList.Item>
        <DescriptionList.Item label="Size" numeric>2,481 KB</DescriptionList.Item>
      </DescriptionList>
    </Panel>
  );
}
```

## Look

`rows` splits each row into a label column of `labelWidth` and the rest for the value, with a `border.base` line between rows and none after the last (with `dividers={false}` there is no line and only the spacing stays). `grid` lays out as many cells of at least `min` as fit, each with its value under its label and no lines. `dividers` and `labelWidth` are used only by `rows` and `min` only by `grid`; each is ignored in the other layout.

The label is `body` text in `ink.secondary` and the value is `body` text in the primary ink. The label is text the reader needs in order to use the list, so it never uses tertiary.

A `truncate` value shrinks to one line and does not push the list wider. When the value is a string, its full text stays in the `title` attribute; a value that is a node gets no `title`, so such a node names itself where it needs to.

ref and native attributes (`id`, `lang`, `aria-*` and the like) go to the `dl` on DescriptionList and to the `div` on Item, and `className` and `data-testid` go to the same element. Each element is both the visible box and the one that carries the meaning.

## Accessibility

It is `dt` and `dd` grouped in a `div` inside a `dl`, a structure HTML allows, so assistive technology reads the pairs as they are. The lines between rows are CSS lines, not elements, so they do not appear in the accessibility tree. Nothing in it is reachable by keyboard (it is read-only); a link or a button put in a value is an ordinary control in the tab order.

## Not included

An `items` array API, copy buttons, editable values and a tertiary label are not included.
