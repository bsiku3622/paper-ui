import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useState } from "react";
import { Box, Button, Grid, Icon, IconButton, Inline, PageHeader, Panel, Sidebar, Stack, Surface, Table, Tabs, Text, Toolbar } from "@studio-baeks/paper-ui";
import { tokens } from "@studio-baeks/paper-ui/tokens";

// Mirrors the full code block of docs/guides/app-layout.md; keep the two in step.
const BAR = `calc(${tokens.shape.control.height.sm} + ${tokens.shape.inset.md} + ${tokens.shape.inset.md})`;
const NAV_ID = "app-nav";
const NAV = [
  { href: "/", label: "Overview" },
  { href: "/jobs", label: "Jobs" },
  { href: "/files", label: "Files" },
];

export function AppShell({ pathname }: { pathname: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Surface as="header" fill="canvas" border="bottom" elevation="sticky" top="none" height={BAR} paddingX="lg">
        <Inline gap="md" height="full">
          <IconButton variant="ghost" shape="rounded" aria-label="Menu" aria-expanded={open} aria-controls={NAV_ID} onClick={() => setOpen(!open)}>
            <Icon><path d="M4 6h16M4 12h16M4 18h16" /></Icon>
          </IconButton>
          <Text as="span" variant="label">Printer console</Text>
        </Inline>
      </Surface>
      <Grid columns={{ base: 1, md: "auto minmax(0, 1fr)" }} align="start">
        <Sidebar id={NAV_ID} label="Main" open={open} onOpenChange={setOpen} offset={BAR}>
          <Sidebar.Group title="Printer">
            {NAV.map((item) => (
              <Sidebar.Item key={item.href} as="a" href={item.href} current={item.href === pathname}>{item.label}</Sidebar.Item>
            ))}
          </Sidebar.Group>
        </Sidebar>
        <Box as="main" id="main" tabIndex={-1} width="full" maxWidth="container.content" padding="lg">
          <Stack gap="xl">
            <PageHeader
              title="Jobs"
              description="Everything the printer has run."
              actions={<Button shape="rounded">New job</Button>}
            />
            <Tabs defaultValue="recent">
              <Tabs.List aria-label="Job lists">
                <Tabs.Tab value="recent">Recent</Tabs.Tab>
                <Tabs.Tab value="scheduled" count={2}>Scheduled</Tabs.Tab>
              </Tabs.List>
              <Tabs.Panel value="recent">
                <Panel
                  title="Recent jobs"
                  flush
                  actions={
                    <Toolbar aria-label="Table tools" size="xs">
                      <Toolbar.Button>Export</Toolbar.Button>
                      <Toolbar.Button>Columns</Toolbar.Button>
                    </Toolbar>
                  }
                >
                  <Table aria-label="Recent jobs">
                    <Table.Head>
                      <Table.Row>
                        <Table.Header>File</Table.Header>
                        <Table.Header numeric>Time</Table.Header>
                      </Table.Row>
                    </Table.Head>
                    <Table.Body>
                      <Table.Row>
                        <Table.Cell>benchy.gcode</Table.Cell>
                        <Table.Cell numeric>1h 42m</Table.Cell>
                      </Table.Row>
                    </Table.Body>
                  </Table>
                </Panel>
              </Tabs.Panel>
              <Tabs.Panel value="scheduled"><Text>Nothing scheduled.</Text></Tabs.Panel>
            </Tabs>
          </Stack>
        </Box>
      </Grid>
    </>
  );
}

const calcOf = (element: HTMLElement) => [...element.style].map((name) => element.style.getPropertyValue(name)).find((value) => value.includes("calc("));

describe("the app layout guide's example", () => {
  it("gives the Sidebar the same offset as the bar's height", () => {
    render(<AppShell pathname="/jobs" />);
    const offset = calcOf(screen.getByRole("navigation", { name: "Main" }));
    expect(offset).toBeTruthy();
    expect(calcOf(screen.getAllByRole("banner")[0]!)).toBe(offset);
  });

  it("marks one current item and joins the menu button to the nav by id", () => {
    render(<AppShell pathname="/jobs" />);
    expect(screen.getAllByRole("link", { current: "page" }).map((link) => link.textContent)).toEqual(["Jobs"]);
    const menu = screen.getByRole("button", { name: "Menu" });
    expect(menu.getAttribute("aria-controls")).toBe(screen.getByRole("navigation", { name: "Main" }).id);
    expect(menu.getAttribute("aria-expanded")).toBe("false");
  });

  it("renders the page title as the h1 and the table inside a named panel", () => {
    render(<AppShell pathname="/" />);
    expect(screen.getByRole("heading", { level: 1, name: "Jobs" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Recent jobs" }).querySelector("table")).toBeTruthy();
  });
});
