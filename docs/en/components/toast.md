# Toast

Toast is a short notice that stacks at the bottom and goes away by itself. It tells the user what just happened (saved, deleted, the connection dropped) and may carry one action, such as undo. Put `<Toast>` once high in the app and call the function that `useToast()` returns from anywhere below it. A message about a promise, a move or a decision is a job for [Dialog](dialog.md), and a message that must stay on the screen is a job for [Notice](../molecules/notice.md).

| part | what it does | main props |
| --- | --- | --- |
| `Toast` | The root that holds the queue of notices and draws it at the bottom of the window. It draws its children as they are | `placement` · `max` · `duration` · `label` · `dismissLabel` |
| `useToast()` | Returns the function that raises a notice. It can only be called inside a `Toast` | none |

| prop | values | default |
| --- | --- | --- |
| `placement` | `bottom` (centred) · `bottom-end` (at the end) | `bottom-end` |
| `max` | How many notices show at once. Past it the oldest one leaves | `3` |
| `duration` | How long a notice stays, in ms. `null` keeps it until it is dismissed | `5000` |
| `label` | The name of the stack of notices | the wording of the language |
| `dismissLabel` | The name of the dismiss button | the wording of the language |

The function `useToast()` returns raises one notice per call and returns its `id`.

| call | what it does |
| --- | --- |
| `toast(message, options?)` | Raises a notice and returns its `id`. Called again with the same `id` it changes that notice instead of stacking a new one |
| `toast.dismiss(id?)` | Dismisses the notice with that `id`. Without one it dismisses the most recent notice |
| `toast.clear()` | Dismisses all of them |

| option | values | default |
| --- | --- | --- |
| `tone` | `neutral` · `info` · `success` · `warning` · `error` (`NOTICE_TONES`) | `neutral` |
| `action` | `{ label, onSelect }`. Pressing it calls `onSelect` and dismisses the notice | none |
| `duration` | How long this notice stays, in ms, or `null` | the `duration` of `Toast`; `null` when there is an `action` |
| `id` | The name of the notice. The same `id` joins into one | made for you |

```tsx
import { Button, Toast, useToast } from "@studio-baeks/paper-ui";

function DeleteButton({ remove, restore }: { remove: () => void; restore: () => void }) {
  const toast = useToast();
  return (
    <Button
      onClick={() => {
        remove();
        toast("Moved to trash", { action: { label: "Undo", onSelect: restore } });
      }}
    >
      Delete
    </Button>
  );
}

export function App() {
  return (
    <Toast placement="bottom-end" max={3}>
      <DeleteButton remove={() => {}} restore={() => {}} />
    </Toast>
  );
}
```

## Being read

A notice is read once, the moment it appears, by [`announce()`](../primitives/a11y.md): `polite` for most and `assertive` for `error`. What is said is the text of the notice, and unless the tone is `neutral` a word for the tone (Success, Warning, Error and so on, wording of the language) comes before it. The visible notice is not a second live region (no `role="status"` or `alert`, no `aria-live`), so the same notice is not read twice. Changing a notice through the same `id` reads the changed text again. The message is a `ReactNode`, so the text that is read is taken from the drawn text (textContent).

The tone is never carried by colour alone. A notice that is not `neutral` has a picture in the status ink of its tone before the text (`aria-hidden`) and a word for the tone that cannot be seen (`VisuallyHidden`) in front of the text. The face is the same floating card whatever the tone: a `raised` face, a `border.base` line and the shadow of the `toast` elevation.

## The stack

The stack stands as a `role="region"` only while at least one notice exists, and its name (`aria-label`) is the wording of the language (`messages.toastRegion`, "Notifications" in English and "알림" in Korean) unless the `label` prop changes it. The stack is a `position: fixed` box at the bottom of the window, and `placement` picks the centre or the end. There is no `ref` for it; the other native attributes, `className` and `data-testid` go to the stack, because the root element is the visible box. The stack stands at the very end of the document (a portal), so it is last in the Tab order, and it stays off the bottom by the larger of the phone's safe area (`env(safe-area-inset-bottom)`) and `layout.gutter`. One notice is never wider than `measure.xs` or than the window.

Notices stack with the earlier one above and the later one nearer the bottom. Past `max` the oldest notice leaves. A notice leaves by itself once `duration` is over, and on its way out it passes through the `exit` motion role once before it is gone from the document (under reduced motion it ends at once). `duration` can be given per notice, and `null` keeps it until it is dismissed. Called again with the same `id`, the notice joins into one and the time starts again. Calling `useToast()` outside a `Toast` throws an error that says what to fix.

## Pausing and dismissing

The time of a notice stops in three cases and, when released, goes on from what was left: while the pointer is over the notice, while focus is inside it, and while the document is hidden (the tab is in the background). It is a promise that nothing disappears while it is being read.

A notice with an `action` has a ghost, xs, rounded button in the normal Tab order. Pressing it calls `onSelect` and dismisses the notice. A notice with an action that vanishes before a keyboard user can reach it is a trap, so the default `duration` of a notice with an action is `null` (it does not leave by itself). The app decides the time, and even then it stops while focus is inside. Still, the stack stands at the very end of the document, so a keyboard needs several Tab presses to reach it. So nothing is made possible by a notice alone: an undo must have another way in the app too.

Every notice has a dismiss button (a ghost, xs, rounded icon button) named by `dismissLabel` or the wording of the language (`messages.toastDismiss`, "Dismiss" · "닫기"). Escape, with focus inside a notice, dismisses that notice, and no other key does. When a notice closes while focus is inside it (by its button, Escape, running out of time or being pushed out past `max`), focus goes back to the element that had it before it came to the notice (and stays at the end of the document if that element is gone).

## Stacking order

A notice stands on the `toast` elevation and shows above a modal (`modal`). While a modal is open, though, focus is held inside the modal, so the buttons of a notice cannot be reached by keyboard, and pressing outside the modal closes the modal, because the buttons of a notice are outside it too. Take what happens over a modal to be read aloud only, and keep an action that has to be pressed inside the modal. The stack is attached to the window, so `bottom-end` does not meet the start edge where the rail of a [Sidebar](README.md#sidebar) stands; on a screen narrow enough for a centred notice (`bottom`) to touch the rail, use `bottom-end`.

## Looks not shipped

- **The dark pill.** The dark pill that the demo kit and Funky draw, `theme="inverse"` with `radius="full"`. This system chose a `raised` card with a shadow for things that float, and the pill is a matter of shape, so it was left for the owner to decide.
- Notices that follow a promise, swipe to dismiss, a custom content slot per notice, and notices that survive navigation were not built.
