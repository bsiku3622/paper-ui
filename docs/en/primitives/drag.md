# Drag

The Drag Primitive is the second-order primitive that owns drag-to-move and dropping. It chooses neither colour nor size; it exposes state through `data-*` attributes and children functions so that the consumer attaches styles. Input normalization and native drag and drop are delegated to React Aria, and Paper owns the public API and the connection to state (options, events and item types are all declared by Paper). The keyboard button of a transfer drag (Draggable.Handle) is a native button, and its press is handled directly by the drag hook.

| Component | Hook | Responsibility | Default |
| --- | --- | --- | --- |
| Draggable | useDraggable | mode, activation, disabled, move or transfer options | move / surface. Handle is a separate input target |
| Droppable | useDroppable | allowed operations and the onDrop lifecycle, disabled | keyboard-accessible div |
| FileDrop | — | a Droppable that hands over only the files dropped on it. onFiles · accept · multiple · onReject · disabled | a div with no role and no Tab stop. It paints nothing and says nothing |

## Drag: move and transfer

Draggable · useDraggable state two contracts through mode.

| Mode | Responsibility | Required input |
| --- | --- | --- |
| move, the default | Moves by x/y coordinates | none |
| transfer | Data drag and drop | getItems() |

The two modes share disabled and activation=surface/handle. The default of activation is surface. When handle is chosen, both pointer and keyboard input start only from the handle. An example of a panel that uses a handle is as follows.

```tsx
<Draggable activation="handle" defaultPosition={{ x: 0, y: 0 }} aria-label="Movable panel">
  <Draggable.Handle aria-label="Move panel">⠿</Draggable.Handle>
  <Text>The whole box moves.</Text>
  <Button>Independent inner action</Button>
</Draggable>
```

Draggable is a div by default, and `as` chooses another tag. The children function receives `{ position, isDragging, isDisabled }` (`DraggableState`). A disabled Draggable stops only dragging and its inner content keeps working; it gets `data-disabled` and the projection that fits the target (`aria-disabled` on a div, native `disabled` on a button), and shows a not-allowed cursor.

Draggable.Handle (`DraggableHandleProps`) must be inside a parent Draggable and requires aria-label. It is a native button by default and `as` can choose another target, `disabled` follows the projection of the [shared contract](README.md#shared-contract), and the Handle's own `disabled` turns off all pointer and key input of that Handle even while the Draggable is alive. The Handle handles keyboard dragging directly with React Aria's press, so it is not wrapped in `Pressable` (if a click follows the press, the drag is cancelled). The input target is the Handle, and the target of measuring and moving is the whole Draggable. In surface mode too, input that starts on a child button · input · textarea · select · link · contenteditable · data-drag-ignore is not treated as a move. Arrow keys in an inner input do not move the parent either.

Move mode accepts position/defaultPosition/onPositionChange, axis=both/x/y, keyboardStep, and onDragStart/onDragMove/onDragEnd/onDragCancel. The event provides position, delta from the start point and pointerType. The component moves with CSS translate, and a hook user applies position to their own element. Arrow keys move it, and Escape during a pointer move returns to the start coordinates and calls onDragCancel. That Escape stops there, so a modal or popover the drag happens in stays open, and the next Escape, after the drag, closes it. A pointer the browser cancels (`pointercancel`) ends the move the same way, as a cancel, and onDragEnd is not called. A switch to disabled also cancels a move in progress.

One arrow key press moves by `keyboardStep`. `keyboardStep` is a gap step name (`xs` · `sm` · `md` · `lg` …), the default is `sm` (8), and it is converted to pixels by measuring at the Draggable element's position when the key is pressed, so if a subtree overrides the gap scale, the step follows. A pointer move is as far as the pointer went, regardless of the step.

Free movement is a visual offset inside the layout. Reordering, collision handling, snapping, boundary limits and saving position are not provided, and the higher-level composition that needs them decides.

An example that separates the move target and the handle in the hook.

```tsx
const { dragProps, handleProps, position } = useDraggable({ activation: "handle" });

return (
  <div {...dragProps} style={{ translate: position.x + "px " + position.y + "px" }}>
    <button {...handleProps} type="button" aria-label="Move panel">⠿</button>
    <PanelContents />
  </div>
);
```

useDraggable returns dragProps · handleProps · position · isDragging · cancel. dragProps contains the move target's ref and data-dragging · data-disabled · aria-disabled, and handleProps contains data-dragging · data-disabled. To use them with external refs and events, merge them with `mergeProps`, and do not overwrite one side with an object spread. Draggable and Droppable connect the internal ref and the ref they were given together.

## Transfer and Drop

The getItems of transfer mode returns an array of records of MIME type and string data (`DragItem`). getAllowedDropOperations chooses the allowed move/copy/link operations (`DropOperation`), and onDragStart/onDragMove/onDragEnd receive the lifecycle (`TransferDragEvent`). The native drag preview uses the whole box. Even if only the Handle is registered, a keyboard and screen-reader path is provided with it.

Droppable · useDroppable accept getDropOperation(types, allowedOperations), getDropOperationForPoint, onDropEnter/onDropMove/onDropExit/onDropActivate/onDrop, and disabled. getDropOperation returns an allowed operation or cancel. Its `types` (`DragTypes`) say with `has(type)` which kinds the drag carries and with `hasFiles` whether it carries files: the kind of a file is not known during the drag in every engine, but that files are carried is. useDroppable takes no ref argument. The result is dropProps (ref · data-drop-target · data-disabled · aria-disabled) and isDropTarget, and the events are Paper's own types such as `DropEvent` · `DropEnterEvent`.

An example that passes and reads text data.

```tsx
<Draggable mode="transfer" activation="handle"
  getItems={() => [{ "text/plain": "Paper item" }]}>
  <Draggable.Handle aria-label="Transfer item">⠿</Draggable.Handle>
  <Text>Item to transfer</Text>
</Draggable>

<Droppable aria-label="Receive item"
  getDropOperation={(types, allowed) =>
    types.has("text/plain") && allowed.includes("copy") ? "copy" : "cancel"}
  onDrop={async ({ items }) => {
    for (const item of items) {
      if (item.kind === "text") console.log(await item.getText("text/plain"));
    }
  }}>
  Area that receives the item
</Droppable>
```

A drop item delivers data from an engine that supports the text/file/directory forms. The accepted formats and the data change to apply are decided by the consumer. Droppable is a div by default and `as` chooses another target. The children function receives `{ isDropTarget, isDisabled }` (`DroppableState`), and data-drop-target is provided too. A disabled Droppable stops only receiving drops and its inner content keeps working; it gets `data-disabled` and the projection that fits the target, and shows a not-allowed cursor. The keyboard path starts at the source with Enter, moves between targets with Tab, and drops with Enter or cancels with Escape. The accessible label and product-specific alternative UI such as file selection or pasting are provided by the consumer.

A Droppable inside a Droppable: the inner one takes the drag and the drop, and the outer one does not hear them. The outer one's `isDropTarget` turns off the moment the pointer enters the inner one, and on again when it leaves.

Receiving files belongs to [FileDrop](#filedrop), below. It does in one step what a Droppable leaves to the app: filtering the `FileDropItem`s and turning them into `File`s.

## FileDrop

FileDrop is the part that receives dragged-in files, and the drop-side twin of [FileTrigger](press.md#filetrigger). Give both the same `onFiles` and the files chosen by a press and the files dropped end in one function. It stands on Droppable (`useDroppable`), so it is a div by default, `as` chooses another target (`<FileDrop as={Surface}>` · `<Surface as={FileDrop}>`), and the ref and native attributes go to that element. Children is a node or a function that receives `{ isDropTarget, isDisabled }` (`FileDropState`), and `data-drop-target` is set too. FileDrop paints nothing (only the not-allowed cursor that Droppable gives) and says nothing, so there is no new message. Dropped files arrive through `onFiles`, so the native `onDrop` is not accepted.

`onFiles` receives a real array of the accepted `File`s (`Array.isArray` is true), in the order they were dropped, once, and only when there is at least one. It is not called when text or a link was dropped, when only a folder was dropped, or when no file is accepted. Folders are ignored in this version: a dropped folder's files are not read, and a folder dropped with files is skipped while the files are taken. Reading the files finishes at the moment of the drop, so `onFiles` is called right after the drop (one microtask later).

Without `multiple`, only the first accepted file is handed over, as a chooser without `multiple` lets only one be picked. With `multiple` every accepted file is handed over. A file after the first matched `accept` and was only not handed over, so it is not a rejected file (it does not go to `onReject`).

`accept` has the same syntax as the input's `accept` attribute. It is split on commas, whitespace and empty entries are ignored, and case does not matter. An entry is an extension (`.json`, compared with the end of the file name), a MIME type (`image/png`, which must equal `File.type`) or a wildcard (`image/*`), and a file that matches any one is accepted. A file whose type the browser does not know (`File.type` is an empty string) can match only by extension. Without `accept` every file is accepted. The same string can be given to FileTrigger's `accept` unchanged.

`onReject` receives the array of dropped files that do not match `accept`. It is called only when there is at least one, after `onFiles` when files were accepted (one drop can call both). FileDrop says nothing, so telling the user about a rejected file is up to the app that receives this callback. Giving `onReject` stops the zone from refusing a drag of files before the drop (next contract), because to speak of a rejected file it has to be dropped.

A drag that carries no file is not a place to drop on any FileDrop (`cancel`), and `isDropTarget` does not turn on. That holds whatever `accept` is, and without one: text dragged across a zone does not light it. Every engine tells during the drag whether files are carried (`types.hasFiles`), and FileDrop looks at that first.

Whether a drag that does carry files can be refused before the drop depends on `accept` and on the engine, because during the drag the browser tells at most the kind (MIME type) of a file, and its name only once it is dropped.

| During the drag | What it tells about the files | When `accept` is only MIME types and wildcards | When `accept` has an extension, or there is none |
| --- | --- | --- | --- |
| Chromium · Firefox | the MIME type of each file (none for a file the operating system does not know) | refused before the drop when no type matches | every drag of files is taken, and the drop filters |
| WebKit | only that there are files, not their kinds | a drag of files counts as matching any MIME type and is taken | the same as above |

Refusing during the drag is the twin of filtering at the drop: both judge by the same `accept`, and the filter is final. A drag of a folder carries files too, so the zone lights, and the drop skips it.

Unlike Droppable, FileDrop is a plain region with neither a role nor a `tabIndex`. Files are dragged in, not dropped by a key, and the use of this part is to put a button such as [FileTrigger](press.md#filetrigger) inside the zone; if the zone were a button itself, a button would sit in a button and there would be two Tab stops. The inner button is the way to choose files by keyboard. A disabled zone still sets `data-disabled` and `aria-disabled`, as the contract below says.

A FileDrop inside a FileDrop: the inner one takes the drop and the outer one does not hear it, because React Aria stops the drag events that happen on the inner element there. The outer one's `isDropTarget` turns off the moment the pointer goes into the inner one, and on again when it leaves. A file the inner one refuses does not pass to the outer one either. If a file the inner one does not take belongs to the outer one, the only way is to drop it outside the inner area.

When `disabled`, it takes no drag and `onFiles` is not called by a drop. `data-disabled` and the projection that fits the target (`aria-disabled` on a div) are set, and the inner content keeps working, as with Droppable.

An example that gives one function to two parts. The press that chooses and the drop that drags end with the same `onFiles` and `accept`.

```tsx
import { Button, FileDrop, FileTrigger } from "@studio-baeks/paper-ui";

const upload = (files: File[]) => files.forEach((file) => console.log(file.name));

export const UploadZone = () => (
  <FileDrop accept=".gcode,.g" multiple onFiles={upload} onReject={(files) => console.warn(files.map((file) => file.name))}>
    <Button as={FileTrigger} accept=".gcode,.g" multiple onFiles={upload}>Upload</Button>
  </FileDrop>
);
```

FileDrop does not paint, so the look is the app's stylesheet on `data-drop-target`. A dashed zone with one button inside it, and a panel whose edge lights while a file is dragged over, are the two usual shapes. The dash (`dashed` of `lineRule`) and the lit edge (`stateStyle.dropTarget`) are both token pieces, and Surface has no dashed prop. The example below is gathered in one file, but the two `style()` lines belong in the app's `.css.ts`.

```tsx
import { style } from "@vanilla-extract/css";
import { lineRule, stateStyle, tokens } from "@studio-baeks/paper-ui/tokens";
import { Button, FileDrop, FileTrigger, Stack, Surface, Text } from "@studio-baeks/paper-ui";

export const zone = style([stateStyle.dropTarget, { ...lineRule({ style: "dashed", level: "strong" }), padding: tokens.shape.inset.xl }]);
export const panel = style([stateStyle.dropTarget]);

const add = (files: File[]) => console.log(files.length);

export const Zones = () => (
  <>
    <FileDrop as={Surface} fill="raised" radius="md" className={zone} accept="image/*" multiple onFiles={add}>
      {({ isDropTarget }) => (
        <Stack gap="sm" align="center">
          <Text>{isDropTarget ? "Drop to upload" : "Drag photos here or"}</Text>
          <Button as={FileTrigger} accept="image/*" multiple onFiles={add}>Choose photos</Button>
        </Stack>
      )}
    </FileDrop>
    <FileDrop as={Surface} fill="raised" border radius="md" className={panel} accept=".json" onFiles={add}>
      <Text>Drop anywhere on this panel to open a project file.</Text>
    </FileDrop>
  </>
);
```
