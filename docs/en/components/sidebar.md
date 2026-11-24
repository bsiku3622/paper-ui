# Sidebar

Sidebar is a navigation `<nav>`. On a wide screen it is a rail that sticks beside the page; below the `collapseBelow` breakpoint it becomes a drawer that slides in over a scrim. It is built from items (`Sidebar.Item`), groups (`Sidebar.Group`), a divider (`Sidebar.Divider`) and a place at the bottom (`Sidebar.Footer`).

| Part | What it does | Main props |
| --- | --- | --- |
| `Sidebar` | The `<nav>` root: the rail and the drawer | label · open · defaultOpen · onOpenChange · collapseBelow · offset · width · size |
| `Sidebar.Item` | An item. It stands on Button, so `as` takes a Link, `a` or `button` | as · current · icon · badge · accent · variant · shape · disabled |
| `Sidebar.Group` | A titled group, which can fold | title · collapsible · open · defaultOpen · onOpenChange |
| `Sidebar.Divider` | A divider line | — |
| `Sidebar.Footer` | A place that begins with a divider and stands at the bottom of the rail | — |

```tsx
import { useState } from "react";
import { Icon, IconButton, Sidebar } from "@studio-baeks/paper-ui";

export function Shell({ upload }: { upload: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <IconButton aria-label="Menu" aria-expanded={open} aria-controls="main-nav" onClick={() => setOpen(!open)}>
        <Icon><path d="M4 6h16M4 12h16M4 18h16" /></Icon>
      </IconButton>

      <Sidebar id="main-nav" label="Main" open={open} onOpenChange={setOpen} offset="3.5rem">
        <Sidebar.Group title="Printer">
          <Sidebar.Item as="a" href="/" current icon={<Icon><path d="M4 11 12 4l8 7v9H4z" /></Icon>}>Dashboard</Sidebar.Item>
        </Sidebar.Group>
        <Sidebar.Footer>
          <Sidebar.Item onClick={upload}>Upload</Sidebar.Item>
        </Sidebar.Footer>
      </Sidebar>
    </>
  );
}
```

The root is a `<nav>` named by `label`, and it forwards its ref. A `Sidebar.Group` with a title is a `role="group"` named by that title; without a title it is only a wrapper that stacks its items and has no role.

A `Sidebar.Group` with `collapsible` keeps its title as plain text and puts a small ghost icon button (xs) at the end of the title row to fold it. The title is required, and its absence (an empty string included) is an error in development. The button is named by the title (`aria-labelledby`) and joined to the item list by `aria-expanded` and `aria-controls`; the chevron inside points down when open and toward the inline end when folded (mirrored in RTL), and it turns under reduced motion too. The title row is as tall as that button, and the title text starts on the same line as the items' text. A long title, in a folding Group or not, stays on one line and is cut with an ellipsis. A folded list is `hidden`, so its items leave the tab order and the accessibility tree. `open`, `defaultOpen` (open by default) and `onOpenChange` work controlled or uncontrolled. A Group without `collapsible` stays a titled `role="group"`.

`Sidebar.Item` stands on Button, so `as` takes a router Link, `a` or `button`. Every item is `ghost`; when `current` it carries `aria-current="page"`, which gives it the chosen look (the soft surface inside one line, the look of `framed`), and its text is strong. An item under the pointer only takes the tint and has no line, so it does not pass for the current one. Its size follows the Sidebar's `size` (`sm`, 36, by default). `icon` goes first and `badge` at the end of the line. `accent`, `variant` and `shape` (rounded by default) can be overridden.

Under forced colors the soft face and the line are gone, so the current item becomes a Highlight face with HighlightText, and an item that is not current does not.

At or above the breakpoint it is a rail. It sticks below `offset`, its height is the viewport minus `offset`, and it scrolls inside when it overflows. One `border.base` line hangs on its end edge, with the scrollbar inside it. Its width is `width` (a Dimension, `lg` by default).

Below the breakpoint it is a drawer. With `collapseBelow="always"` it is a drawer at every width, for an app that only ever opens it from a menu button or for a framed preview. It stands fixed at the start side (mirrored in RTL), and its width, never narrower than the rail, grows to `dimension.width.xl` (360) while leaving `layout.gap.3xl` (48) at the end of the screen: on a phone it takes most of the screen, and the strip left over is scrim to press closed. Closed, it is off screen and `inert`, so neither focus nor assistive technology reaches it, and its style is `visibility: hidden` too, so focus cannot reach it in the server HTML before JavaScript attaches (it hides when the closing movement ends and shows at once on opening). Open, it slides into place and contains focus (Tab wraps from the end to the start), and the page outside it becomes `inert` (see the modal paragraph below). A popover opened inside the drawer floats above it. Closing returns focus to whatever opened it; widening the window under an open drawer turns it into the rail, which is not a close, so focus stays where it is. Page scroll is locked while it is open, and the space at the bottom keeps the device's safe area. Its motion is the Motion `state` role, so the movement remains under reduced motion.

While the drawer is open, the whole page except the drawer and its scrim is `inert`: neither pointer, Tab nor reading tools reach it, and it comes back as soon as the drawer closes. There is no `aria-modal`: the same `<nav>` is a non-modal rail on a wide screen, so it keeps its navigation landmark instead of changing meaning only as a drawer. Focus stays contained in the drawer (Tab wraps from the end to the start) and Escape closes it. A browser that does not know `inert` gets `aria-hidden` instead. A popover or dialog opened inside the drawer stands in front the same way the drawer does, so it stays reachable.

The scrim comes and goes with the same motion as a dialog's scrim: opening fades it in with the Motion `enter` role, and closing keeps it until the `exit` role has faded it out. While it leaves it takes no pointer, so the page behind is pressable at once, and under reduced motion it appears and disappears without movement. There is no new duration.

The open state belongs to the app. A drawer that is open when the window narrows or widens stays `open`: a drawer that becomes a rail is not closed, so no `onOpenChange` is called. An app with a menu button that wants the drawer closed after the window narrows has to bind its open state to the breakpoint itself.

The drawer calls `onOpenChange(false)` on Escape pressed inside it (or on the page with nothing focused), on a press of the scrim and on a press of a `Sidebar.Item`. Pressing an item closes it, but a route change that does not go through an item (Back, for one) is invisible to the drawer, so the app has to close `open` itself. A press that was `preventDefault`ed, a press held with Ctrl, Cmd, Shift or Alt, and a press with a button other than the main one do not close it. An Escape pressed in a dialog opened from the drawer that refuses Escape does not close the drawer either. As a rail, pressing an item calls nothing. The button that opens it belongs to the app: join `aria-expanded` and `aria-controls` yourself; Sidebar accepts an `id`.

`Sidebar.Footer` begins with a `Sidebar.Divider`, so put no divider of your own before it. When the list is short it stands at the bottom of the rail; when the list is longer than the rail and the rail scrolls inside, it is not pinned but scrolls with the list.

`offset` is the height of the bar above it (a CSS length) and is 0 when omitted. It is written as one CSS variable, and the rail's sticky position, the drawer's top and the scrim's edge all read that one variable, so they cannot disagree.

| prop | values | default |
| --- | --- | --- |
| `label` | required. The name of the `<nav>` | — |
| `open` · `defaultOpen` · `onOpenChange` | the drawer's open state, controlled or not | closed |
| `collapseBelow` | `sm` · `md` · `lg` · `xl` · `never` · `always` | `md` |
| `offset` | height of the bar above (a CSS length) | none (0) |
| `width` | Dimension | `lg` |
| `size` | Control size of every `Sidebar.Item`. The rail pads `sm` | `sm` |
| `Sidebar.Item` `current` | The current place. `aria-current="page"` and the chosen look | no |
| `Sidebar.Item` `shape` | The item's corners | `rounded` |
| `Sidebar.Item` `icon` · `badge` | A picture before the line · a mark at its end | none |
| `Sidebar.Group` `collapsible` | An icon button at the end of the title row folds it. `title` required | no |
| `Sidebar.Group` `open` · `defaultOpen` · `onOpenChange` | The fold state when `collapsible`. Controlled or uncontrolled | open |
