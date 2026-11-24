# Dialog

Dialog is a modal with a title. It stands on [Floating](../primitives/float.md) with `presentation="modal"`, so the scrim, the containing and returning of focus, Escape, dismissal by pressing outside, the scroll lock, `aria-modal` and the way it comes and goes all belong to Floating. Dialog adds only the face (`raised`, `lg` corners, `xl` padding), the frame of title, description, body and actions, and three widths.

| Part | What it does | Main props |
| --- | --- | --- |
| `Dialog` | The root, which holds the open state | open · defaultOpen · onOpenChange |
| `Dialog.Trigger` | The button that opens it. The same part as `Floating.Trigger` | `as` |
| `Dialog.Content` | The modal face with a title | title · description · actions · actionsLayout · closeButton · closeLabel · size · role · dismissable · keyboardDismissDisabled · initialFocusRef |
| `Dialog.Close` | The button that closes it. The same part as `Floating.Close` | `as` |

```tsx
import { useState } from "react";
import { Button, Dialog } from "@studio-baeks/paper-ui";

export function DeleteFile({ remove }: { remove: () => void }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button accent="error" onClick={() => setOpen(true)}>Delete</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <Dialog.Content
          role="alertdialog"
          dismissable={false}
          keyboardDismissDisabled
          title="Delete benchy.gcode?"
          description="This cannot be undone."
          actions={
            <>
              <Button as={Dialog.Close} variant="ghost">Cancel</Button>
              <Button accent="error" onClick={() => { remove(); setOpen(false); }}>Delete</Button>
            </>
          }
        />
      </Dialog>
    </>
  );
}
```

A button inside the Dialog that opens it joins the open state through `Dialog.Trigger`. The Atom gives the look, so it is `<Button as={Dialog.Trigger}>`. `<Dialog.Trigger as={Button}>` is a development error: a part has no way to take an Atom as its target (the same as [Floating](../primitives/float.md)).

```tsx
import { Button, Dialog } from "@studio-baeks/paper-ui";

export function Rename() {
  return (
    <Dialog>
      <Button as={Dialog.Trigger}>Rename</Button>
      <Dialog.Content title="Rename file" closeButton size="md">
        …
      </Dialog.Content>
    </Dialog>
  );
}
```

## Name

`Dialog` holds only the open state, and while it is closed `Dialog.Content` draws nothing. Open, it is a modal with `aria-modal`; `Dialog.Trigger` opens it and `Dialog.Close` closes it. Both are Floating's parts as they are, so they are given to an Atom as `<Button as={Dialog.Trigger}>`.

`title` is required and is an `h2` in the `title` role. It names the modal (`aria-labelledby`). `description` is the text that explains it (`aria-describedby`) in `ink.secondary`. `role` is `dialog` by default; give a confirmation of something that cannot be undone `alertdialog`. `role` changes only the semantics and leaves dismissal by pressing outside and by Escape as it was, so a confirmation that must not close without a choice also gets `dismissable={false}` (turns off the outside press) and `keyboardDismissDisabled` (turns off Escape).

## Body and actions

The children are the body under the title and description. `actions` is the row of actions under the body; by default (`actionsLayout="row"`) it is one line gathered at the end that wraps when it runs short. `actionsLayout="stack"` stacks the actions one to a line at full width, for a dialog whose buttons carry details. The order of the actions and which one is the main one is the app's to decide.

`closeButton` puts a close icon button (ghost, sm) beside the title. Its name is `closeLabel` when you give one. Otherwise it is the locale's message (`messages.close`, "Close" in English and "닫기" in Korean), which `PaperProvider`'s `messages` changes for the whole app. With a closing button in the actions row you need not add it.

## Size and overflow

`size` is three widths: `sm` (the default) is the reading width `measure.xs`, `md` is `measure.xl`, and `lg` is `container.content`. None goes past the window (`layout.gutter` stays at the edge), and in a narrower window it shrinks to fit. `sm` is for a confirmation or a short input dialog, and `lg` for wide content such as an editor. The vocabulary is `DIALOG_SIZES` and `DialogSize` from `/tokens`.

When the content is taller than the window the dialog stops within the window's height and scrolls inside its face. The page's scroll is locked while it is open.

Under forced colors the raised face, the shadow and the scrim are gone, so a dialog keeps its edge as a 1px solid border (CanvasText). Every floating surface, including the list of a Select and the calendar panel of a DatePicker, follows the same rule.

## Closing and first focus

`ref`, native attributes, `className` and `data-testid` go to the modal face. The ways to close and the first focus are Floating's, handed through as they are: `dismissable` (close on pressing outside, on by default), `keyboardDismissDisabled` (do not close on Escape) and `initialFocusRef` (the element that takes focus when it opens). Without one, the first tab stop inside takes it, and focus returns to the element that opened the dialog when it closes.
