# Toolbar

Toolbar is a row of same-looking buttons set out in groups. Twenty buttons are still one Tab stop, and inside the row the arrow keys move. A button that switches on and off (bold, italic) has a pressed state through `selected`. There is no overflow menu for buttons that do not fit, and no app-shell role. A row that runs out of room wraps.

| part | what it does | main props |
| --- | --- | --- |
| `Toolbar` | The row, `role="toolbar"`. It needs a name | `aria-label` (required) · `orientation` · `size` |
| `Toolbar.Group` | A `role="group"` for buttons that belong together | `aria-label` |
| `Toolbar.Button` | A button of the row. With an `icon` and no text it is an icon button | `icon` · `selected` · Button's props |
| `Toolbar.Divider` | The line between groups. It is drawn across the row | Divider's `level` |

| prop | values | default |
| --- | --- | --- |
| `orientation` | `horizontal` · `vertical` | `horizontal` |
| `size` | The control size of every `Toolbar.Button` | `sm` |
| `Toolbar.Button` `icon` | A picture before the text. Without text (`children`) the button is an icon button and a name (`aria-label` or `aria-labelledby`) is required | none |
| `Toolbar.Button` `selected` | The pressed state. It puts `aria-pressed` on the button | none (no pressed state) |
| `Toolbar.Button` `variant` · `shape` | The same axes as Button | `ghost` · `rounded` |

```tsx
import { Icon, Toolbar } from "@studio-baeks/paper-ui";
import { useState } from "react";

export function Format() {
  const [bold, setBold] = useState(false);
  return (
    <Toolbar aria-label="Formatting">
      <Toolbar.Group aria-label="History">
        <Toolbar.Button icon={<Icon><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></Icon>} aria-label="Undo" />
        <Toolbar.Button icon={<Icon><path d="m15 14 5-5-5-5" /><path d="M20 9H9.5a5.5 5.5 0 0 0 0 11H13" /></Icon>} aria-label="Redo" disabled />
      </Toolbar.Group>
      <Toolbar.Divider />
      <Toolbar.Group aria-label="Text">
        <Toolbar.Button
          icon={<Icon><path d="M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z" /></Icon>}
          aria-label="Bold"
          selected={bold}
          onClick={() => setBold(!bold)}
        />
      </Toolbar.Group>
      <Toolbar.Divider />
      <Toolbar.Button>Clear</Toolbar.Button>
    </Toolbar>
  );
}
```

## Navigation

The root is `role="toolbar"`, named by `aria-label`, with `aria-orientation` saying its direction. The buttons inside are joined by [RovingFocus](../primitives/focus.md), so there is one Tab stop. Tab enters the row on the button that last had focus (the first one at the start), and another Tab leaves the row. Inside, Left and Right move focus when horizontal and Up and Down when vertical, and Home and End go to the first and last. Pressing past the end stops there and does not wrap (`loop` is not used). In a document that runs right to left, Left and Right swap.

A disabled button follows RovingFocus's contract: it is in neither the arrow order nor the Tab order. The arrow keys skip it and go to the next enabled button. So focus never loses its place when a button that comes and goes (Undo) is disabled, but a keyboard user cannot read the reason it is disabled by focusing it. If the reason matters, say it in text outside the row.

## Pressed state

Give `Toolbar.Button` `selected` and it carries `aria-pressed` (`true` or `false`); a switched-on button takes the chosen look, the soft face inside one `border.base` line (the look of `framed`). A switched-off button is a `ghost`, with neither face nor line. A button without `selected` is a plain button with no pressed state (no `aria-pressed`). The app holds the state: wire `selected` and `onClick`. A set where only one can be on at a time is not a Toolbar's job but [SegmentControl](../atoms/README.md)'s.

## Groups

`Toolbar.Group` is a `role="group"` named by `aria-label`, and it sets its buttons together at an `xs` gap. Between groups the gap is `sm`, and a `Toolbar.Divider` between them draws its line across the direction of the row: a vertical line in a horizontal row, a horizontal line in a vertical one, stretched to the height (width) of the row. A horizontal row wraps onto the next line when it runs short. A button set directly in the row without a group is part of the same row.

## Buttons

`Toolbar.Button` stands on [Button](../atoms/README.md#button--iconbutton--spinner--link) and is `ghost` and `rounded` by default (buttons inside panels and rows are rounded). Its size follows the Toolbar's `size`, and one button can override it with `size`. With text (`children`) the `icon` goes before the text; with an `icon` and no text it is an [IconButton](../atoms/README.md#button--iconbutton--spinner--link), so `aria-label` is required by type. Nothing stops a solid button in a row, but the rule stays that each area has one solid button, for its main action.

`ref`, native attributes, `className`, `style` and `data-testid` go to the `role="toolbar"` element on `Toolbar`, and to the button itself on `Toolbar.Button`. The root is the visible box, so the two never split.
