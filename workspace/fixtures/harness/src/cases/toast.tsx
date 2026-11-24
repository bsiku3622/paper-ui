import { Button, Dialog, Text, Toast, useToast } from "@studio-baeks/paper-ui";
import { useRef, useState } from "react";

function Raisers() {
  const toast = useToast();
  const [undone, setUndone] = useState(0);
  const count = useRef(0);
  return (
    <main style={{ padding: 16, display: "flex", gap: 12, flexWrap: "wrap", alignItems: "start" }}>
      <Button data-testid="raise" onClick={() => toast(`Note ${++count.current}`)}>Raise</Button>
      <Button data-testid="raise-error" onClick={() => toast("Disk full", { tone: "error" })}>Error</Button>
      <Button data-testid="raise-success" onClick={() => toast("Synced", { tone: "success" })}>Success</Button>
      <Button data-testid="raise-action" onClick={() => toast("Deleted", { action: { label: "Undo", onSelect: () => setUndone((value) => value + 1) } })}>Action</Button>
      <Button data-testid="raise-timed" onClick={() => toast("Timed action", { action: { label: "Undo", onSelect: () => setUndone((value) => value + 1) }, duration: 2000 })}>Timed</Button>
      <Button data-testid="raise-long" onClick={() => toast("A long notice that has to wrap onto several lines inside a narrow window without pushing the stack out of it", { tone: "warning", action: { label: "Undo", onSelect: () => {} } })}>Long</Button>
      <Button data-testid="clear" onClick={() => toast.clear()}>Clear</Button>
      <Dialog>
        <Button as={Dialog.Trigger} data-testid="modal-open">Modal</Button>
        <Dialog.Content title="Modal" data-testid="modal" actions={<Button data-testid="raise-in-modal" onClick={() => toast("From the modal")}>Raise here</Button>} />
      </Dialog>
      <Text data-testid="state">{`undone=${undone}`}</Text>
    </main>
  );
}

export const ToastCase = () => (
  <Toast placement={new URLSearchParams(location.search).get("placement") === "bottom" ? "bottom" : "bottom-end"} max={3} duration={3000}>
    <Raisers />
  </Toast>
);
