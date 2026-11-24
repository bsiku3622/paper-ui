import { Button, Dialog, Icon, IconButton, Text, Tooltip } from "@studio-baeks/paper-ui";
import { useState } from "react";

const SAVE = <Icon><path d="M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6" /></Icon>;

export const TooltipCase = () => {
  const [open, setOpen] = useState("closed");
  return (
    <main style={{ padding: 16, display: "grid", gap: 24, justifyItems: "start" }}>
      <Tooltip placement="top">
        <Button as={Tooltip.Trigger} data-testid="edge-trigger" variant="hairline" style={{ justifySelf: "end" }}>Edge</Button>
        <Tooltip.Content data-testid="edge-tip">A hint long enough to wrap onto several lines when the window is as narrow as a phone, and still stay inside the window</Tooltip.Content>
      </Tooltip>
      <Button data-testid="before">Before</Button>
      <Tooltip onOpenChange={(next) => setOpen(next ? "open" : "closed")}>
        <IconButton as={Tooltip.Trigger} aria-label="Save" data-testid="trigger">{SAVE}</IconButton>
        <Tooltip.Content data-testid="tip">Saves the file</Tooltip.Content>
      </Tooltip>
      <Tooltip>
        <Tooltip.Trigger as="span" data-testid="wrapper"><Button disabled>Publish</Button></Tooltip.Trigger>
        <Tooltip.Content data-testid="tip-disabled">Name the file first</Tooltip.Content>
      </Tooltip>
      <Dialog>
        <Button as={Dialog.Trigger} data-testid="dialog-open">Open dialog</Button>
        <Dialog.Content title="Report" data-testid="dialog">
          <Tooltip>
            <IconButton as={Tooltip.Trigger} aria-label="Export" data-testid="dialog-trigger">{SAVE}</IconButton>
            <Tooltip.Content data-testid="dialog-tip">Exports the report</Tooltip.Content>
          </Tooltip>
        </Dialog.Content>
      </Dialog>
      <Text data-testid="state">{open}</Text>
    </main>
  );
};
