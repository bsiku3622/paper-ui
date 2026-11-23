import { Button, Icon, Text, Toolbar } from "@studio-baeks/paper-ui";
import { useState } from "react";

const UNDO = <Icon><path d="M9 14 4 9l5-5" /><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" /></Icon>;
const BOLD = <Icon><path d="M7 4h6a4 4 0 0 1 0 8H7zM7 12h7a4 4 0 0 1 0 8H7z" /></Icon>;
const ITALIC = <Icon><path d="M19 4h-9M14 20H5M15 4 9 20" /></Icon>;

export const ToolbarCase = () => {
  const [bold, setBold] = useState(false);
  const [italic, setItalic] = useState(true);
  const [clicks, setClicks] = useState(0);
  return (
    <main style={{ padding: 16, display: "grid", gap: 24, justifyItems: "start" }}>
      <Button data-testid="before">Before</Button>
      <Toolbar aria-label="Format" data-testid="format">
        <Toolbar.Group aria-label="History">
          <Toolbar.Button icon={UNDO} aria-label="Undo" onClick={() => setClicks(clicks + 1)} />
          <Toolbar.Button icon={UNDO} aria-label="Redo" disabled />
        </Toolbar.Group>
        <Toolbar.Divider data-testid="divider" />
        <Toolbar.Group aria-label="Text">
          <Toolbar.Button icon={BOLD} aria-label="Bold" selected={bold} onClick={() => setBold(!bold)} />
          <Toolbar.Button icon={ITALIC} aria-label="Italic" selected={italic} onClick={() => setItalic(!italic)} />
        </Toolbar.Group>
        <Toolbar.Divider />
        <Toolbar.Button icon={UNDO}>Clear</Toolbar.Button>
      </Toolbar>
      <Button data-testid="after">After</Button>
      <Text data-testid="state">{`bold=${bold} italic=${italic} clicks=${clicks}`}</Text>
      <Toolbar aria-label="Tools" orientation="vertical" data-testid="vertical">
        <Toolbar.Group aria-label="Pointer">
          <Toolbar.Button icon={BOLD} aria-label="Select" />
          <Toolbar.Button icon={ITALIC} aria-label="Move" />
        </Toolbar.Group>
        <Toolbar.Divider />
        <Toolbar.Button icon={UNDO} aria-label="Erase" />
      </Toolbar>
      <div style={{ width: 200 }}>
        <Toolbar aria-label="Narrow" data-testid="narrow">
          {Array.from({ length: 12 }, (_, index) => <Toolbar.Button key={index} icon={BOLD} aria-label={`Tool ${index + 1}`} />)}
        </Toolbar>
      </div>
    </main>
  );
};
