import { Button, Droppable, FileTrigger, Icon, IconButton, Inline, Stack, Text, type DropEvent } from "@studio-baeks/paper-ui";
import { useState } from "react";

const UPLOAD = <Icon><path d="M12 19V6" /><path d="m6 11 6-6 6 6" /><path d="M5 21h14" /></Icon>;

export const FileCase = () => {
  const [picked, setPicked] = useState<string[]>([]);
  const [times, setTimes] = useState(0);
  const [cardClicks, setCardClicks] = useState(0);
  const [idle, setIdle] = useState(true);
  const take = (files: File[]) => {
    setPicked(files.map((file) => file.name));
    setTimes((count) => count + 1);
  };
  const drop = async ({ items }: DropEvent) => take(await Promise.all(items.flatMap((item) => (item.kind === "file" ? [item.getFile()] : []))));
  return (
    <Stack gap="md" padding="lg" width="28rem">
      <Inline gap="sm" align="center">
        <Button as={FileTrigger} accept=".gcode,.g,.gco" disabled={!idle} onFiles={take} data-testid="upload">
          {UPLOAD}
          Upload &amp; print
        </Button>
        <IconButton as={FileTrigger} variant="hairline" aria-label="Upload files" multiple onFiles={take} data-testid="upload-icon">{UPLOAD}</IconButton>
        <Button as={FileTrigger} variant="ghost" disabled onFiles={take} data-testid="upload-disabled">Disabled</Button>
        <Button as={FileTrigger} variant="ghost" capture="environment" accept="image/*" onFiles={take} data-testid="upload-camera">Camera</Button>
        <Button variant="ghost" size="sm" onClick={() => setIdle((value) => !value)} data-testid="toggle-idle">Toggle idle</Button>
      </Inline>
      <div role="group" aria-label="Card" onClick={() => setCardClicks((count) => count + 1)}>
        <FileTrigger onFiles={take} data-testid="upload-card">Inside a card</FileTrigger>
      </div>
      <Droppable onDrop={drop}>
        <Button as={FileTrigger} variant="ghost" fullWidth multiple onFiles={take} data-testid="upload-zone">Drop files or press</Button>
      </Droppable>
      <Text as="output" variant="caption" data-testid="picked">{picked.join(",")}</Text>
      <Text as="output" variant="caption" data-testid="times">{times}</Text>
      <Text as="output" variant="caption" data-testid="card-clicks">{cardClicks}</Text>
    </Stack>
  );
};
