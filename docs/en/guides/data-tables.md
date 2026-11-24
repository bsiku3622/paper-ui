# Data tables

This page builds a screen that shows a list of records. It puts a filter row and a table inside a panel with a title bar, and ties sorting, selection, loading, an empty list, an error and row actions into one component. Table does not take `columns` and `rows` and lay them out for you, so holding every piece of state is the app's job, and this page shows the order of it.

## Structure

```text
Panel (title · actions)
  filter row    search Field · range SegmentControl
  Table         sortable headers · selection cells · row actions
    when empty, keep the header and span one cell with an EmptyState
```

Panel is the first surface on the ground, so it owns the shadow and the face, and the table and the row inside stand on it with no face of their own. `flush` fills the filter row and the table to the edges, and the row gets its inner padding directly through `Inline`'s `padding`. Inside a `flush` body the table's first cell text matches the title even without `inset` ([Panel](../components/panel.md)).

## The full code

```tsx
import { useEffect, useMemo, useState } from "react";
import { Badge, Box, Button, Checkbox, Dialog, EmptyState, Field, Icon, IconButton, Inline, Notice, Panel, Progress, SegmentControl, Table, Text, VisuallyHidden, announce, type TableSort } from "@studio-baeks/paper-ui";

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
```

## The filter row

Search is a `Field` and the range is an outline `SegmentControl` of the same control height. They are controls inside a panel, so all are `rounded`, and the pill `track` SegmentControl is for when it floats alone. When the choices grow, swap the SegmentControl for a `Select` ([Choosing a part](choosing.md)). A change in the number of filtered results reaches a screen reader only if the app tells it with `announce`. The EmptyState page says the same ([EmptyState](../molecules/empty-state.md#accessibility)).

## Sorting

The app holds the sort state. Give `Table.Header` an `onSort` and its content becomes a button with a direction arrow, and pressing it only calls `onSort()`. Which direction to switch to, and actually ordering the rows, is the app's work, and it hands back the changed `sort` (`ascending`, `descending` or `none`). In the code above `sortBy` flips the direction when you press the same column again and starts at ascending when you press another. Only the current sort column has an `aria-sort`, and the other sortable columns are `none`. The only alignment axis for a column is `numeric`. Give a numeric column `numeric` on both the header and the cells to end-align it, and a text column, given nothing, aligns to the start ([Table](../components/table.md#sorting)).

## Selection

`selected` on `Table.Row` paints the selected face and announces `aria-selected`. The table gives no selection column, so put a `Checkbox` in the first column as in the code above. The Checkbox in the header selects all and becomes `indeterminate` when only some are chosen. Name each Checkbox with `aria-label`. When one or more are chosen, put "N selected" and the bulk action in the panel's `actions`. That action is the area's one solid button, and if it cannot be undone, like deleting, it is `accent="error"`. Before anything is chosen there is no solid button.

A row itself is not a Tab stop. If a press on the row opens something, the same thing must be reachable from a link or a button in a cell for the keyboard to reach it.

## Three states

Loading, an empty list and an error are different states, and each uses a different part.

- **Loading**: a `Progress` without a value shows an open-ended pulse. It needs a name (`aria-label`). The bar is only for the eyes, so also tell it once with `announce` when loading starts. The code above calls it when `status` becomes `loading`.
- **Empty list**: when the filter leaves no result, keep the header and put an `EmptyState` with `size="sm"` in a cell that spans the row. Whether to keep or remove the header is a choice, and the code above keeps it, because the column names left on screen make it readable what is missing. There is one next action (`Clear filters`), and when there was no data from the start, that action becomes "Create new".
- **Error**: something that could not be loaded is not empty. Write one sentence in the panel with a [Notice](../molecules/notice.md) `tone="error"` and put a retry button in the `action` at its end. A Notice is `role="alert"` by itself when it is an `error`, so you do not announce it separately.

## Row actions

A row's action is an `IconButton`, and `aria-label` is required. Put the row's name in it so you can tell which row it is. Deleting something that cannot be undone is confirmed by opening a [Dialog](../components/dialog.md) as `role="alertdialog"`. Give `dismissable={false}` and `keyboardDismissDisabled` together so it cannot close without a choice, and deleting one row and deleting in bulk use the same dialog.

## Narrow screens

When the table gets narrower than its box, it scrolls sideways inside the box and becomes a keyboard-reachable Tab stop only while it overflows. Take out a column that does not matter by giving both its header and its cells `hideBelow`, which drops it in windows narrower than that breakpoint. In the code above the state column does this. Give long text `truncate` on the cell so it is cut to one line, and give that column's header a floor or a width with `minWidth` or `maxWidth`. The app tells the full text of a cut string with `title` or the like ([Table](../components/table.md#truncating-and-narrow-screens)). Showing a list of cards on a narrow screen is the app's job.

## Limits

Virtual scrolling for thousands of rows is outside the package. Table keeps every row in the DOM. To pin the header, give `stickyHeader` and `maxHeight` together.

## Checklist

- The app holds the sort state, and `sort` and `onSort` are connected on each header
- `numeric` given on both the header and the cells of numeric columns
- Every selection Checkbox has a name, and the bulk action is the area's one solid button
- Each of loading, empty and error uses the right part, and loading is also announced with `announce`
- Row actions are an `IconButton` with an `aria-label`, and deleting is confirmed by an `alertdialog`
- `hideBelow` given on both header and cells of the column to drop on a narrow screen
