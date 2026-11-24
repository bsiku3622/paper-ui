# Tooltip

Tooltip is a short piece of text that appears when a control is pointed at or reached by the keyboard. It puts a sentence or two beside the control: what a button with no label does, why a blocked button is blocked. It stands on the popover of [Floating](../primitives/float.md), has `role="tooltip"`, never takes focus, and this part owns the delays and Escape. A layer with something to click in it is not a Tooltip but a Floating.

| part | what it does | main props |
| --- | --- | --- |
| `Tooltip` | The root that holds the open state and the timing | open · defaultOpen · onOpenChange · openDelay · closeDelay · placement · disabled |
| `Tooltip.Trigger` | What is pointed at. It is joined to the text by `aria-describedby` | Given to an Atom with `as`, as in `<IconButton as={Tooltip.Trigger}>`, or wrapped with `<Tooltip.Trigger as="span">` |
| `Tooltip.Content` | The box that holds the text. `role="tooltip"` | Text only |

```tsx
import { Icon, IconButton, Tooltip } from "@studio-baeks/paper-ui";

export function SaveButton({ onSave }: { onSave: () => void }) {
  return (
    <Tooltip>
      <IconButton as={Tooltip.Trigger} aria-label="Save" onClick={onSave}>
        <Icon><path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6" /></Icon>
      </IconButton>
      <Tooltip.Content>Saves the file</Tooltip.Content>
    </Tooltip>
  );
}
```

## Anatomy

`Tooltip` is the root, and `Tooltip.Trigger` and `Tooltip.Content` stand inside it. The Trigger takes its target with `as`: usually an Atom receives the part with `as={Tooltip.Trigger}` and stays its own element, and the Trigger itself is a `button` by default, with `type="button"` so it never submits a form. The Content puts `role="tooltip"` on its visible box, and while it is open the Trigger points at that box's id with `aria-describedby`. A caller's `aria-describedby` is kept and the box's id is added after it; while closed, the Trigger has no `aria-describedby` and the Content draws nothing. `ref` and native attributes go to the element that carries the meaning (the Trigger's target, the Content's box), and `className` and `data-testid` go to the part's visible box. A part used outside the `Tooltip` root throws.

A Tooltip names or describes; it does not stand in for an accessible name. An `IconButton` with no text still needs `aria-label` when it has a Tooltip, and while the tooltip is open the button's name is still its `aria-label`. The Tooltip's text is read as a description added to that name (`aria-describedby`).

## State

`open`, `defaultOpen` and `onOpenChange` choose controlled or uncontrolled state (the same rule as the state of Floating). When controlled, it opens only when `open` changes, and the owner is told through `onOpenChange`. When `disabled`, it never opens, it closes if it was open when `disabled` began, and the Trigger's `aria-describedby` goes too.

## Opening

Pointing with a mouse or a pen opens it after `openDelay` (200 ms from `MOTION.enter` by default), and a pointer that leaves in between never opens it. Keyboard focus opens it at once, without waiting. Focus opens it only when it is `:focus-visible`; focus that comes from pressing the mouse does not. When the pointer leaves or focus goes, it closes after `closeDelay` (100 ms from `MOTION.exit` by default). Both delays are in milliseconds, and `0` does not wait. The Motion roles have no duration for waiting after pointing, so the nearest duration roles were borrowed.

A touch pointer does not open it by pointing. A Tooltip is a hint for people using a pointer or the keyboard, so information that a person on a touch screen also needs is not kept only in a Tooltip but in text on the screen or in `aria-label`.

The tooltip does not close while the pointer moves from the Trigger onto the Content (WCAG 1.4.13). While the pointer is on the Content it stays open, and when it leaves the Content too, it closes after `closeDelay`.

Escape closes the Tooltip and does not move focus. An Escape that a Tooltip has taken stops there, so a Dialog or a [Menu](menu.md) that holds the Tooltip is not closed by that Escape and is closed by the next one.

## Content

The Content holds text only. Putting in something that has to be pressed (a link, a button, an input) logs a development error once (`[paper-ui] Tooltip.Content must not hold interactive elements: a tooltip is text that names or describes its trigger.`). The Content is not a focusable element and takes no focus. A layer with something to press in it is the popover of [Floating](../primitives/float.md).

## A blocked control

A disabled control receives neither pointer events nor focus, so a Trigger given straight to a `disabled` button shows no Tooltip. When the reason for the block has to be shown, wrap the control in `<Tooltip.Trigger as="span">`. The wrapping span listens to the pointer (a cover over the blocked control makes it hear in every engine), and the Tooltip opens from a span that holds a blocked control. A blocked control cannot take focus, so here the Tooltip opens by pointer only; if keyboard users need the reason too, block with `aria-disabled` in place of `disabled` and let focus reach it.

## Look

The face is the `raised` that Toast and the popovers of Floating use, with a border and `md` corners, and the text is `caption`. It floats, so it has Floating's shadow. Its width is its content, and it wraps beyond `lg` and never passes the width of the window. The default place is above the Trigger (`top`), and it flips to the other side when there is no room. The gap is `xs`.

Under forced colours the face and the shadow drop, so the Tooltip draws a solid `CanvasText` edge one stroke wide, the same rule as the other faces of Floating.

## Looks not shipped

- **The dark pill.** A dark pill with white text on a `theme="inverse"` face, which is the look of the Tooltip in many systems. This system chose to give what floats a `raised` card with a shadow (as Toast, Menu and Floating do), and an inverse face is a question of shape, so it is held back. Whether to use it is the owner's choice.

## Not included

- Grouping several Tooltips so the second opens with no wait (warm-up)
- A layer with something to press in it (that is Floating)
- Long-press on touch
