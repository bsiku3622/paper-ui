import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useEffect, useMemo, useState } from "react";
import { Badge, Box, Button, Checkbox, Dialog, EmptyState, Field, Icon, IconButton, Inline, Notice, Panel, Progress, SegmentControl, Table, Text, VisuallyHidden, announce, type TableSort } from "@studio-baeks/paper-ui";

// Mirrors the full code block of docs/guides/data-tables.md; keep the two in step.
type Job = { id: string; file: string; state: "done" | "failed"; minutes: number };
type SortKey = "file" | "minutes";
type Direction = "ascending" | "descending";

export function JobsPanel({ jobs, status, retry, remove }: { jobs: Job[]; status: "loading" | "error" | "ready"; retry: () => void; remove: (ids: string[]) => void }) {
  const [query, setQuery] = useState("");
  const [state, setState] = useState("all");
  const [sort, setSort] = useState<{ key: SortKey; direction: Direction }>({ key: "file", direction: "ascending" });
  const [selected, setSelected] = useState<string[]>([]);
  const [pending, setPending] = useState<string[]>([]);

  useEffect(() => {
    if (status === "loading") announce("Loading jobs");
  }, [status]);

  const rows = useMemo(() => {
    const words = query.trim().toLowerCase();
    const found = jobs.filter((job) => (state === "all" || job.state === state) && job.file.toLowerCase().includes(words));
    const sign = sort.direction === "ascending" ? 1 : -1;
    return [...found].sort((a, b) => sign * (sort.key === "file" ? a.file.localeCompare(b.file) : a.minutes - b.minutes));
  }, [jobs, query, state, sort]);

  const sortBy = (key: SortKey) => setSort((current) => ({ key, direction: current.key === key && current.direction === "ascending" ? "descending" : "ascending" }));
  const directionOf = (key: SortKey): TableSort => (sort.key === key ? sort.direction : "none");
  const allSelected = rows.length > 0 && rows.every((job) => selected.includes(job.id));
  const toggle = (id: string) => setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  const confirm = () => {
    remove(pending);
    setSelected((current) => current.filter((id) => !pending.includes(id)));
    announce(`${pending.length} deleted`);
    setPending([]);
  };

  return (
    <>
      <Panel
        title="Jobs"
        flush
        actions={
          selected.length > 0 ? (
            <Inline gap="sm">
              <Text as="span" variant="caption" ink="secondary">{`${selected.length} selected`}</Text>
              <Button size="sm" accent="error" shape="rounded" onClick={() => setPending(selected)}>Delete</Button>
            </Inline>
          ) : undefined
        }
      >
        <Inline gap="sm" wrap padding="lg">
          <Field aria-label="Search files" type="search" placeholder="Search files" value={query} onChange={(event) => setQuery(event.target.value)} />
          <SegmentControl aria-label="State" variant="outline" shape="rounded" value={state} onValueChange={setState}>
            <SegmentControl.Item value="all">All</SegmentControl.Item>
            <SegmentControl.Item value="done">Done</SegmentControl.Item>
            <SegmentControl.Item value="failed">Failed</SegmentControl.Item>
          </SegmentControl>
        </Inline>
        {status === "loading" ? (
          <Box padding="lg"><Progress aria-label="Loading jobs" /></Box>
        ) : status === "error" ? (
          <Box padding="lg">
            <Notice tone="error" title="Could not load jobs" action={<Button size="xs" variant="ghost" shape="rounded" onClick={retry}>Try again</Button>}>
              Check the connection and try again.
            </Notice>
          </Box>
        ) : (
          <Table aria-label="Jobs">
            <Table.Head>
              <Table.Row>
                <Table.Header>
                  <Checkbox aria-label="Select all jobs" checked={allSelected} indeterminate={selected.length > 0 && !allSelected} onChange={() => setSelected(allSelected ? [] : rows.map((job) => job.id))} />
                </Table.Header>
                <Table.Header minWidth="md" sort={directionOf("file")} onSort={() => sortBy("file")}>File</Table.Header>
                <Table.Header hideBelow="sm">State</Table.Header>
                <Table.Header numeric sort={directionOf("minutes")} onSort={() => sortBy("minutes")}>Minutes</Table.Header>
                <Table.Header><VisuallyHidden>Actions</VisuallyHidden></Table.Header>
              </Table.Row>
            </Table.Head>
            <Table.Body>
              {rows.length === 0 ? (
                <Table.Row>
                  <Table.Cell colSpan={5}>
                    <EmptyState size="sm" title="No jobs match" description="Change the search or the state." action={<Button size="xs" variant="hairline" shape="rounded" onClick={() => { setQuery(""); setState("all"); }}>Clear filters</Button>} />
                  </Table.Cell>
                </Table.Row>
              ) : (
                rows.map((job) => (
                  <Table.Row key={job.id} selected={selected.includes(job.id)}>
                    <Table.Cell><Checkbox aria-label={`Select ${job.file}`} checked={selected.includes(job.id)} onChange={() => toggle(job.id)} /></Table.Cell>
                    <Table.Cell truncate>{job.file}</Table.Cell>
                    <Table.Cell hideBelow="sm"><Badge size="xs" accent={job.state === "done" ? "success" : "error"} dot>{job.state}</Badge></Table.Cell>
                    <Table.Cell numeric>{job.minutes}</Table.Cell>
                    <Table.Cell>
                      <IconButton size="xs" variant="ghost" shape="rounded" aria-label={`Delete ${job.file}`} onClick={() => setPending([job.id])}>
                        <Icon><path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" /></Icon>
                      </IconButton>
                    </Table.Cell>
                  </Table.Row>
                ))
              )}
            </Table.Body>
          </Table>
        )}
      </Panel>
      <Dialog open={pending.length > 0} onOpenChange={(open) => { if (!open) setPending([]); }}>
        <Dialog.Content
          role="alertdialog"
          dismissable={false}
          keyboardDismissDisabled
          title={pending.length === 1 ? "Delete this job?" : `Delete ${pending.length} jobs?`}
          description="This cannot be undone."
          actions={
            <>
              <Button as={Dialog.Close} variant="ghost" shape="rounded">Cancel</Button>
              <Button accent="error" shape="rounded" onClick={confirm}>Delete</Button>
            </>
          }
        />
      </Dialog>
    </>
  );
}

const JOBS: Job[] = [
  { id: "a", file: "benchy.gcode", state: "done", minutes: 102 },
  { id: "b", file: "gear.gcode", state: "failed", minutes: 15 },
  { id: "c", file: "arm.gcode", state: "done", minutes: 240 },
];

const mount = (status: "loading" | "error" | "ready" = "ready", remove = vi.fn(), retry = vi.fn()) => {
  render(<JobsPanel jobs={JOBS} status={status} retry={retry} remove={remove} />);
  return { remove, retry };
};
const header = (name: string) => screen.getByRole("columnheader", { name });
const fileCells = () => screen.getAllByRole("cell").map((cell) => cell.textContent).filter((text) => text?.endsWith(".gcode"));

describe("the data tables guide's example", () => {
  it("sorts by the file column first and flips it on a second press, with aria-sort following", () => {
    mount();
    expect(header("File").getAttribute("aria-sort")).toBe("ascending");
    expect(header("Minutes").getAttribute("aria-sort")).toBe("none");
    expect(fileCells()).toEqual(["arm.gcode", "benchy.gcode", "gear.gcode"]);
    fireEvent.click(within(header("File")).getByRole("button"));
    expect(header("File").getAttribute("aria-sort")).toBe("descending");
    expect(fileCells()).toEqual(["gear.gcode", "benchy.gcode", "arm.gcode"]);
    fireEvent.click(within(header("Minutes")).getByRole("button"));
    expect(header("Minutes").getAttribute("aria-sort")).toBe("ascending");
    expect(header("File").getAttribute("aria-sort")).toBe("none");
  });

  it("marks chosen rows with aria-selected and offers the bulk action only once something is chosen", () => {
    mount();
    expect(screen.queryByText("1 selected")).toBeNull();
    fireEvent.click(screen.getByLabelText("Select gear.gcode"));
    expect(screen.getByText("1 selected")).toBeTruthy();
    expect(screen.getByRole("row", { name: /gear.gcode/ }).getAttribute("aria-selected")).toBe("true");
    expect((screen.getByLabelText("Select all jobs") as HTMLInputElement).indeterminate).toBe(true);
  });

  it("keeps the header and shows an empty state when the filter matches nothing", () => {
    mount();
    fireEvent.change(screen.getByLabelText("Search files"), { target: { value: "nothing" } });
    expect(screen.getByText("No jobs match")).toBeTruthy();
    expect(header("File")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Clear filters" }));
    expect(fileCells().length).toBe(3);
  });

  it("shows a valueless progress while loading and a retry in an error notice", () => {
    const first = render(<JobsPanel jobs={JOBS} status="loading" retry={vi.fn()} remove={vi.fn()} />);
    const bar = screen.getByRole("progressbar", { name: "Loading jobs" });
    expect(bar.hasAttribute("value")).toBe(false);
    first.unmount();
    const retry = vi.fn();
    render(<JobsPanel jobs={JOBS} status="error" retry={retry} remove={vi.fn()} />);
    expect(screen.getByRole("alert").textContent).toContain("Could not load jobs");
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(retry).toHaveBeenCalledTimes(1);
  });

  it("confirms a row's delete in an alertdialog before removing it", () => {
    const { remove } = mount();
    fireEvent.click(screen.getByRole("button", { name: "Delete gear.gcode" }));
    const dialog = screen.getByRole("alertdialog", { name: "Delete this job?" });
    expect(remove).not.toHaveBeenCalled();
    fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));
    expect(remove).toHaveBeenCalledWith(["b"]);
  });
});
