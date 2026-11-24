# ConfirmDialog

ConfirmDialog is a yes or no confirmation on [Dialog](../components/dialog.md). It brings a cancel and a confirm button, a lock while it waits, a line for when it fails, and a `danger` tone for what cannot be undone, and it replaces the busy lock and error line every app has written for itself. It has no look of its own: opening and closing, containing and returning focus, Escape and outside press are all `Dialog`'s. It is a Molecule that composes `Dialog` and [Notice](notice.md), and the one thing it holds is whether it is waiting, with no overlay behaviour of its own.

## When to use it

- A decision that ends in yes or no is a ConfirmDialog. With an input or several steps, use [Dialog](../components/dialog.md) directly.
- A message that does not stop the flow is a [Notice](notice.md).
- Telling the user something happened and then taking it back is the job of Toast.

## Props

| prop | values | default |
| --- | --- | --- |
| `open` · `defaultOpen` · `onOpenChange` | The open state, controlled or uncontrolled | closed |
| `trigger` | The opening button. It is drawn inside the open state's root, so give it `<Button as={Dialog.Trigger}>` | none |
| `title` | The title. It names the modal | required |
| `description` | The description under the title. It describes the modal | none |
| `confirmLabel` · `cancelLabel` | The text of the two buttons | `confirmConfirm` · `confirmCancel` of the language catalog |
| `tone` | `default` · `danger` | `default` |
| `size` | `sm` · `md` · `lg` (`DIALOG_SIZES`) | Dialog's default |
| `onConfirm` | Called when confirm is pressed. It may return a promise | none |
| `errorText` | The text of the failure line, a node or a function of the error | `confirmFailed` of the language catalog |
| `children` | A body under the description | none |
| `data-testid` | To the visible box (the dialog) | none |

`ref` goes to the dialog element.

```tsx
import { Button, ConfirmDialog, Dialog } from "@studio-baeks/paper-ui";

export function DeleteEntry({ remove }: { remove: () => Promise<void> }) {
  return (
    <ConfirmDialog
      tone="danger"
      title="Delete this entry?"
      description="This cannot be undone."
      confirmLabel="Delete"
      errorText={(error) => `It could not be deleted: ${String(error)}`}
      onConfirm={remove}
      trigger={<Button as={Dialog.Trigger} accent="error" variant="hairline">Delete…</Button>}
    />
  );
}
```

## Waiting and failure

[contract:molecules.confirm-dialog.pending]: #
When `onConfirm` returns a promise, the dialog is waiting until it settles.

1. The confirm button is `loading`, so it cannot be pressed, and it speaks its own announcement (the `loading` message).
2. The cancel button is disabled.
3. Outside press and Escape do not close it (`dismissable={false}` and `keyboardDismissDisabled`).
4. There is no close button to begin with. The way out is cancel.
5. When the promise resolves the dialog closes through `onOpenChange(false)`. When `onConfirm` returns no promise, it closes as soon as confirm is pressed.
6. A confirm pressed while waiting does not call `onConfirm` again. If the promise settles after the dialog is gone, no state changes and `onOpenChange` is not called.

[contract:molecules.confirm-dialog.failure]: #
When the promise rejects or `onConfirm` throws, the dialog stays open and stops waiting, and a `Notice tone="error"` appears above the actions. The Notice's `role="alert"` reads its text. The text is `errorText` (a node or a function of the error), or `confirmFailed` when it is left out. The next confirm clears the line and tries again, and a dialog closed and opened again keeps no old error.

## Tone and focus

[contract:molecules.confirm-dialog.tone]: #
`default` is `role="dialog"` and its confirm button is a `solid` `primary`. `danger` is `role="alertdialog"` and its confirm button is a `solid` `error`. Cancel is `ghost` either way, and the confirm button is the only solid one.

[contract:molecules.confirm-dialog.focus]: #
First focus goes to the confirm button in `default` and to the cancel button in `danger`, so something that cannot be undone is not run by one Enter. When it closes, focus returns to the `trigger`.

## Text

[contract:molecules.confirm-dialog.labels]: #
The title names the dialog and `description` describes it. The text of the two buttons comes from the catalog `PaperProvider`'s `locale` picks (`confirmConfirm` and `confirmCancel`, "Confirm" and "Cancel" in English), and `confirmLabel` and `cancelLabel` replace it. The default text of the failure line (`confirmFailed`) comes from the same catalog.

## Accessibility

The dialog's name and description, containing and returning focus, and Escape are `Dialog`'s. What this part adds is the promises of the sections above: where focus starts (`focus`), not closing while it waits (`pending`), and the failure read as an `alert` (`failure`). The two buttons are ordinary controls in the tab order and are pressed with Enter and Space.

## Not included

A confirmation with an input (`PromptDialog`), several steps, a "do not ask again" checkbox and a `busy` prop on `Dialog` are not included.
