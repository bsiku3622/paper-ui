import { Icon, IconButton, Sidebar } from "@studio-baeks/paper-ui";
import { useState } from "react";

const glyph = <Icon><path d="M4 11 12 4l8 7v9H4z" /></Icon>;

export const RtlCase = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div style={{ position: "sticky", top: 0, zIndex: 20, display: "flex", alignItems: "center", boxSizing: "border-box", height: "3.5rem", padding: "0 16px", background: "Canvas" }}>
        <IconButton data-testid="rtl-menu" aria-label="Menu" aria-expanded={open} aria-controls="rtl-nav" onClick={() => setOpen(!open)}>
          <Icon><path d="M4 6h16M4 12h16M4 18h16" /></Icon>
        </IconButton>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "auto minmax(0, 1fr)" }}>
        <Sidebar id="rtl-nav" data-testid="rtl-sidebar" label="Main" offset="3.5rem" open={open} onOpenChange={setOpen}>
          <Sidebar.Group title="Printer" collapsible defaultOpen={false} data-testid="rtl-group">
            <Sidebar.Item icon={glyph}>Files</Sidebar.Item>
          </Sidebar.Group>
          <Sidebar.Group title="Machine" collapsible>
            <Sidebar.Item icon={glyph}>Dashboard</Sidebar.Item>
          </Sidebar.Group>
        </Sidebar>
        <main style={{ padding: 16 }}>Page</main>
      </div>
    </>
  );
};
