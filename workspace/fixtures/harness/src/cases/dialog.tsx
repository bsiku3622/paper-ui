import { Button, DatePicker, Dialog, Field, Floating, Select, Text } from "@studio-baeks/paper-ui";
import { useRef, useState } from "react";

export const DialogCase = () => {
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [removed, setRemoved] = useState(0);
  const [changes, setChanges] = useState<boolean[]>([]);
  const nameRef = useRef<HTMLInputElement>(null);
  return (
    <main style={{ padding: 16, display: "flex", gap: 12, flexWrap: "wrap" }}>
      <Button accent="error" onClick={() => setDeleteOpen(true)} data-testid="delete-open">Delete benchy.gcode</Button>
      <Dialog open={deleteOpen} onOpenChange={(next) => { setChanges((all) => [...all, next]); setDeleteOpen(next); }}>
        <Dialog.Content
          role="alertdialog"
          title="Delete benchy.gcode?"
          description="This cannot be undone."
          data-testid="delete-dialog"
          actions={
            <>
              <Button as={Dialog.Close} variant="ghost">Cancel</Button>
              <Button accent="error" onClick={() => { setRemoved((count) => count + 1); setDeleteOpen(false); }}>Delete</Button>
            </>
          }
        />
      </Dialog>

      <Dialog>
        <Button as={Dialog.Trigger} data-testid="rename-open">Rename</Button>
        <Dialog.Content title="Rename file" closeButton size="md" initialFocusRef={nameRef} data-testid="rename-dialog" actions={<Button as={Dialog.Close}>Done</Button>}>
          <Field ref={nameRef} aria-label="File name" defaultValue="benchy.gcode" />
        </Dialog.Content>
      </Dialog>

      <Dialog>
        <Button as={Dialog.Trigger} data-testid="stack-open">Start print</Button>
        <Dialog.Content title="Start print" actionsLayout="stack" data-testid="stack-dialog" actions={<><Button as={Dialog.Close}>Start now</Button><Button as={Dialog.Close} variant="ghost">Cancel</Button></>} />
      </Dialog>

      <Dialog>
        <Button as={Dialog.Trigger} data-testid="long-open">Config editor</Button>
        <Dialog.Content title="Config editor" size="lg" closeButton data-testid="long-dialog" actions={<Button as={Dialog.Close}>Close</Button>}>
          {Array.from({ length: 60 }, (_, index) => <Text key={index}>printer.cfg line {index + 1}</Text>)}
        </Dialog.Content>
      </Dialog>

      <Dialog>
        <Button as={Dialog.Trigger} data-testid="locked-open">Locked</Button>
        <Dialog.Content title="Locked" dismissable={false} keyboardDismissDisabled data-testid="locked-dialog" actions={<Button as={Dialog.Close}>Close</Button>} />
      </Dialog>

      <Dialog>
        <Button as={Dialog.Trigger} data-testid="pickers-open">Schedule</Button>
        <Dialog.Content title="Schedule" actions={<Button as={Dialog.Close}>Done</Button>}>
          <Select aria-label="Dialog select" defaultValue="alpha">
            <Select.Option value="alpha">Alpha</Select.Option>
            <Select.Option value="beta">Beta</Select.Option>
          </Select>
          <DatePicker aria-label="Dialog date" defaultValue="2026-11-20" />
        </Dialog.Content>
      </Dialog>

      <Floating>
        <Floating.Trigger data-testid="modal-open">Modal panel</Floating.Trigger>
        <Floating.Content presentation="modal" aria-label="Modal panel">
          <Select aria-label="Panel select" defaultValue="alpha">
            <Select.Option value="alpha">Alpha</Select.Option>
            <Select.Option value="beta">Beta</Select.Option>
          </Select>
          <DatePicker aria-label="Panel date" defaultValue="2026-11-20" />
        </Floating.Content>
      </Floating>

      <Text data-testid="removed">removed {removed}</Text>
      <Text data-testid="changes">{changes.map(String).join(",")}</Text>
    </main>
  );
};
