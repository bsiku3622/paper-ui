# Stat

A Stat is one figure with a name. The value sits under its label, and a unit and a short note can follow. `Stat.Group` lays several of them out. It only lays out and wires, and has no look of its own: no face, no line, no shadow, and its text is drawn by the roles of `Text`.

## When to use it

- Use it when the number is the content: the user reads it on its own and decides something from it. A reading (throughput, temperature, free space) or a count the user acts on (requests waiting for approval) is that.
- Do not use it for a decorative row of totals at the top of a page. Four numbers laid side by side with vertical lines between them tell the reader nothing and only fill the screen. Stat has no such strip. If the value is read inside a sentence or a table, the text or a cell of a [Table](../components/table.md) is right.
- If it needs a face, the app puts it in a [Panel](../components/panel.md) or a `Surface`. A card around each number is not Stat's job; it is a `Surface` per number.
- To tag a state with one word, use [Badge](../atoms/README.md). For progress, use [Progress](../atoms/README.md).

## Props

| prop | values | default |
| --- | --- | --- |
| `label` | The name. It says what the value is | required |
| `value` | The value | required |
| `unit` | A unit set after the value on its baseline | none |
| `note` | A short remark under the value | none |
| `tone` | `info` · `success` · `warning` · `error`: colours the ink of `note` only. It needs a `note` | none |
| `size` | `sm` · `md` · `lg` (`STAT_SIZES`) | `md` |
| `className` · `data-testid` | To the root | none |

The props of `Stat.Group` are these.

| prop | values | default |
| --- | --- | --- |
| `min` | The width of the narrowest cell (`DIMENSIONS`) | `md` |
| `gap` | The space between cells (`SPACES`) | `lg` |
| `children` | The `Stat`s | required |
| `className` · `data-testid` | To the root `dl` | none |

```tsx
import { Panel, Stat } from "@studio-baeks/paper-ui";

export function Link() {
  return (
    <Panel title="Connection">
      <Stat.Group>
        <Stat label="Throughput" value="12.4" unit="MB/s" note="+3% from last week" tone="success" />
        <Stat label="Latency" value="38" unit="ms" />
        <Stat label="Pending requests" value="7" note="2 older than a day" tone="warning" />
      </Stat.Group>
    </Panel>
  );
}
```

## Look

`size` picks the text role of the value. `sm` is `heading` (20), `md` is `title` (24) and `lg` is `display` (32); the default is `md`. All the roles are weight 600 and `numeric`, so digits take the same width. The unit is the `secondary` `caption`, set after the value on its baseline.

The label is the `caption` in `ink.secondary`. It is never tertiary: the label is the text that tells the reader what the number is, so it has to be read.

`tone` colours the ink of `note` and nothing else; the value and the label are never coloured. So that colour is never the only carrier of meaning, a tone always sits on text, and a `tone` without a `note` reports an error once in development. A `note` without a tone is `secondary`.

A Stat has no face, no line and no shadow, and draws no divider between cells. The app puts it in a `Panel` or a `Surface` to give it a face.

`Stat.Group` is a grid of auto-fit columns that keeps the narrowest cell at `min`. Where there is room the cells stand in one row; when it narrows they wrap and never scroll sideways. The space between cells is `gap`.

Ref and native attributes go to the root, and `className` and `data-testid` go to the same root. The root is both the visible box and the element that carries the meaning. In `Stat.Group` the root is the `dl`.

## Accessibility

The label and the value are one pair of a description list. A lone `Stat` renders a `dl` with the label as `dt` and the value, unit and note together in one `dd`, so a reader says "12.4 MB/s, +3% from last week" in one go. `Stat.Group` is itself the `dl`, and a `Stat` inside it renders one `div` holding the `dt` and the `dd`. The children of `Stat.Group` are `Stat`s placed directly under it, with no wrapper element between them. There is no role or keyboard behaviour: it is text.

## Not included

Dividers between cells (when the grid wraps, the place of a line is awkward; the app flushes the cells in a `Panel`), trend arrows, sparklines, a delta computed for you, a card face and a loading skeleton.
