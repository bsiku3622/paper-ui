import { Badge, Field, Icon, IconButton, Table, VisuallyHidden } from "@studio-baeks/paper-ui";
import { useState } from "react";

const TRASH = <Icon><path d="M4 7h16M10 11v6m4-6v6M6 7l1 13h10l1-13M9 7V4h6v3" /></Icon>;

const JOBS = [
  { id: "1", file: "benchy.gcode", result: "completed", started: "11/14 09:20", time: "1h 12m", filament: "4.82 m" },
  { id: "2", file: "calibration_cube_20mm_with_a_very_long_name_for_truncation.gcode", result: "cancelled", started: "11/13 22:05", time: "0h 08m", filament: "0.31 m" },
  { id: "3", file: "bracket_v3.gcode", result: "completed", started: "11/13 15:40", time: "2h 41m", filament: "9.07 m" },
  { id: "4", file: "spool_holder.gcode", result: "failed", started: "11/12 18:11", time: "0h 52m", filament: "2.66 m" },
] as const;

const ACCENT = { completed: "success", cancelled: "warning", failed: "error" } as const;

const HEATERS = [
  { key: "extruder", label: "Hotend", state: "42%", current: "215.4°C", target: "215" },
  { key: "bed", label: "Bed", state: "off", current: "24.1°C", target: "0" },
] as const;

const frame = { width: 960, boxSizing: "border-box", marginBottom: 24 } as const;

function History() {
  const [selected, setSelected] = useState("3");
  const [sort, setSort] = useState<"ascending" | "descending">("descending");
  return (
    <div style={frame}>
      <Table aria-label="Print history" inset="lg" data-testid="history">
        <Table.Head>
          <Table.Row>
            <Table.Header minWidth="md">File</Table.Header>
            <Table.Header>Result</Table.Header>
            <Table.Header numeric sort={sort} onSort={() => setSort(sort === "ascending" ? "descending" : "ascending")} data-testid="history-started">Started</Table.Header>
            <Table.Header numeric>Print time</Table.Header>
            <Table.Header numeric>Filament</Table.Header>
            <Table.Header><VisuallyHidden>Delete</VisuallyHidden></Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {JOBS.map((job) => (
            <Table.Row key={job.id} hoverable selected={selected === job.id} onClick={() => setSelected(job.id)} data-testid={`history-row-${job.id}`}>
              <Table.Cell truncate data-testid={`history-file-${job.id}`}>{job.file}</Table.Cell>
              <Table.Cell><Badge size="xs" accent={ACCENT[job.result]} dot>{job.result}</Badge></Table.Cell>
              <Table.Cell numeric>{job.started}</Table.Cell>
              <Table.Cell numeric>{job.time}</Table.Cell>
              <Table.Cell numeric>{job.filament}</Table.Cell>
              <Table.Cell numeric><IconButton size="xs" variant="ghost" aria-label={`Delete ${job.file}`}>{TRASH}</IconButton></Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  );
}

function Temperatures() {
  return (
    <div style={frame}>
      <Table aria-label="Temperatures" inset="lg" data-testid="temps">
        <Table.Head>
          <Table.Row>
            <Table.Header>Name</Table.Header>
            <Table.Header>State</Table.Header>
            <Table.Header numeric>Current</Table.Header>
            <Table.Header>Target</Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          {HEATERS.map((heater) => (
            <Table.Row key={heater.key}>
              <Table.Header scope="row">{heater.label}</Table.Header>
              <Table.Cell>{heater.state}</Table.Cell>
              <Table.Cell numeric>{heater.current}</Table.Cell>
              <Table.Cell><Field size="xs" numeric defaultValue={heater.target} aria-label={`${heater.label} target`} /></Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  );
}

const rows = ["a", "b", "c"] as const;

export const TableCase = () => (
  <main style={{ padding: 16 }}>
    <History />
    <Temperatures />

    {(["compact", "regular", "comfortable"] as const).map((density) => (
      <div key={density} style={{ ...frame, width: 320 }}>
        <Table aria-label={`Density ${density}`} density={density} data-testid={`density-${density}`}>
          <Table.Body>
            {rows.map((row) => (
              <Table.Row key={row}><Table.Cell>{row}</Table.Cell><Table.Cell numeric>1.0</Table.Cell></Table.Row>
            ))}
          </Table.Body>
        </Table>
      </div>
    ))}

    <div style={{ ...frame, width: 320 }}>
      <Table aria-label="Plain inset" data-testid="inset-default"><Table.Body><Table.Row><Table.Cell>a</Table.Cell><Table.Cell>b</Table.Cell></Table.Row></Table.Body></Table>
    </div>
    <div style={{ ...frame, width: 320 }}>
      <Table aria-label="Wide inset" inset="xl" data-testid="inset-xl"><Table.Body><Table.Row><Table.Cell>a</Table.Cell><Table.Cell>b</Table.Cell></Table.Row></Table.Body></Table>
    </div>

    <div style={{ ...frame, width: 360 }} data-testid="truncate-frame">
      <Table aria-label="Truncation" data-testid="truncate">
        <Table.Body>
          <Table.Row>
            <Table.Cell truncate data-testid="truncate-free">a_file_name_that_is_far_too_long_to_fit_in_the_column.gcode</Table.Cell>
            <Table.Cell numeric>1.0 m</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    </div>
    <div style={{ ...frame, width: 360 }}>
      <Table aria-label="Bounded truncation">
        <Table.Head>
          <Table.Row><Table.Header width="140px">File</Table.Header><Table.Header numeric>Size</Table.Header></Table.Row>
        </Table.Head>
        <Table.Body>
          <Table.Row>
            <Table.Cell truncate data-testid="truncate-width">a_file_name_that_is_far_too_long_to_fit_in_the_column.gcode</Table.Cell>
            <Table.Cell numeric>1.0 m</Table.Cell>
          </Table.Row>
        </Table.Body>
      </Table>
    </div>

    <div style={{ ...frame, width: 280 }}>
      <Table aria-label="Overflow" data-testid="overflow">
        <Table.Head>
          <Table.Row>
            <Table.Header>File</Table.Header>
            <Table.Header numeric>Started</Table.Header>
            <Table.Header numeric>Print time</Table.Header>
            <Table.Header numeric hideBelow="xl" data-testid="hidden-header">Filament</Table.Header>
          </Table.Row>
        </Table.Head>
        <Table.Body>
          <Table.Row><Table.Cell>benchy.gcode</Table.Cell><Table.Cell numeric>11/14 09:20</Table.Cell><Table.Cell numeric>1h 12m</Table.Cell><Table.Cell numeric hideBelow="xl">4.82 m</Table.Cell></Table.Row>
        </Table.Body>
      </Table>
    </div>
    <div style={{ ...frame, width: 600 }}>
      <Table aria-label="Fits" data-testid="fits">
        <Table.Body><Table.Row><Table.Cell>a</Table.Cell><Table.Cell numeric>1</Table.Cell></Table.Row></Table.Body>
      </Table>
    </div>

    <div style={{ ...frame, width: 360 }}>
      <Table aria-label="Sort only">
        <Table.Head>
          <Table.Row><Table.Header sort="ascending" data-testid="sort-only">Item</Table.Header><Table.Header data-testid="unsorted-plain">Count</Table.Header></Table.Row>
        </Table.Head>
      </Table>
    </div>

    <div style={{ ...frame, width: 360 }}>
      <Table aria-label="Sticky" stickyHeader maxHeight="160px" data-testid="sticky">
        <Table.Head>
          <Table.Row><Table.Header data-testid="sticky-header">Item</Table.Header><Table.Header numeric>Count</Table.Header></Table.Row>
        </Table.Head>
        <Table.Body>
          {Array.from({ length: 14 }, (_, index) => (
            <Table.Row key={index}><Table.Cell>Item {index + 1}</Table.Cell><Table.Cell numeric>{index + 1}</Table.Cell></Table.Row>
          ))}
        </Table.Body>
      </Table>
    </div>
  </main>
);
