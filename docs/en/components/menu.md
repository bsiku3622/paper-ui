# Menu

Menu is a list of actions that a button opens. Pressing the button opens a list of items (with an icon, a hint, danger or disabled), toggle items, group headings and dividers, and choosing an item closes it. It stands on the popover of [Floating](../primitives/float.md), has `role="menu"`, and moves by the arrow keys, Home, End and typing. It exists because a list of buttons set out by hand inside a `Floating.Content` has none of this keyboard.

| part | what it does | main props |
| --- | --- | --- |
| `Menu` | The root that holds the open state | open · defaultOpen · onOpenChange |
| `Menu.Trigger` | The opening button. `aria-haspopup="menu"` | Given to an Atom with `as`, as in `<Button as={Menu.Trigger}>` |
| `Menu.Content` | The list. `role="menu"` | placement · `aria-label` (without it the opening button names it) |
| `Menu.Item` | One action. `role="menuitem"` | icon · hint · onSelect · danger · disabled · closeOnSelect |
| `Menu.CheckItem` | A toggling action. `role="menuitemcheckbox"` | checked · defaultChecked · onCheckedChange · closeOnSelect |
| `Menu.Heading` | The title of a group. Not an item (`role="presentation"`) | |
| `Menu.Divider` | A dividing line | |

```tsx
import { Button, Icon, Menu } from "@studio-baeks/paper-ui";

export function FileMenu({ onRename, onDelete }: { onRename: () => void; onDelete: () => void }) {
  return (
    <Menu>
      <Button as={Menu.Trigger} variant="hairline">Actions</Button>
      <Menu.Content>
        <Menu.Heading>File</Menu.Heading>
        <Menu.Item icon={<Icon><path d="M7 3h7l4 4v14H7z" /></Icon>} hint="F2" onSelect={onRename}>Rename</Menu.Item>
        <Menu.CheckItem defaultChecked>Notifications</Menu.CheckItem>
        <Menu.Divider />
        <Menu.Item danger onSelect={onDelete}>Delete</Menu.Item>
      </Menu.Content>
    </Menu>
  );
}
```

## Roles

`Menu.Content` is `role="menu"`, an item is `role="menuitem"`, and a toggle item is `role="menuitemcheckbox"` whose `aria-checked` says on or off. The opening button names the list (`aria-labelledby` points to the button's id). If you give `aria-label`, that is the name; with neither, Floating logs one development error. The `aria-haspopup="menu"` of the opening button is given through [the rule that a caller's value wins over Floating.Trigger's](../primitives/float.md). `Menu.Heading` is `role="presentation"`, so it is not read as an item. A control such as a switch is never put inside a `menuitem`: a row that holds a switch is a `Menu.CheckItem`. `ref` and native attributes go to the element that carries the meaning (the list box of `Menu.Content`, the `<button>` of an item), and `className` and `data-testid` go to the visible box of that part. A part used outside the `Menu` root throws an error.

## Keyboard

On the opening button, Enter, Space and the down arrow open the menu and put focus on the first item, and the up arrow opens it and puts focus on the last item. In the open list the up and down arrows move focus to the previous and next item and Home and End to the first and last, stopping at the ends without wrapping. The arrow handling is that of [RovingFocus](../primitives/focus.md). A disabled item, unlike the APG advice, takes no focus and is skipped in the arrow order: every item has one focus target, so no separate path is made for it. Choosing an item (click, Enter, Space) calls `onSelect` and closes the list. `Menu.CheckItem` reports its value through `onCheckedChange` and stays open, because switch rows are changed one after another. `closeOnSelect` changes this default on both items.

## Typing to move

Typing a letter in the list moves focus to the next item whose text starts with it (case is ignored, the text of the item is read, and disabled items are skipped). Letters typed within 500 ms of each other gather into one word that is looked up, and a pause starts over. Typing the same letter again cycles through the items that start with it. Except in the middle of a word, Space is the key that presses an item, not a letter.

## Focus

The menu takes focus when it opens (the first item, or the last item if it was opened with the up arrow) and returns it to the opening button when it closes. Escape closes it and returns focus to the opening button. When focus leaves the list (Tab) it closes; moving on to the next Tab stop is the browser's work. Pressing the opening button again closes it.

## Look

The face is `raised` with a border, `md` corners and `xs` padding, and since it floats it has Floating's shadow. The width runs from `md` (160px) to `xl` (360px), never beyond the window on a narrow screen, and long item text is truncated with an ellipsis. An item is a `ghost` button of height `sm` with `rounded` corners, and `danger` is `error` ink. A hint sits at the end of the item in small text, and the check of a toggle item sits in a leading slot. If any item of the menu has a leading slot (an icon or a check), the other items leave that room empty too, so the text starts on one line. A group heading lines up with the start of an item (its leading slot).

## Not included

- Submenus
- Building from an `items` array (items are set out as `Menu.Item`)
- Context menus
