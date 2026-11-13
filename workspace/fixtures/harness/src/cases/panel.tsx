import { Badge, Button, Icon, Panel, Table, Text } from "@studio-baeks/paper-ui";
import { useState } from "react";

const THERMOMETER = <Icon data-testid="temps-icon"><path d="M14 14.8V4a2 2 0 1 0-4 0v10.8a4 4 0 1 0 4 0z" /></Icon>;

const frame = { width: 760, boxSizing: "border-box", marginBottom: 24 } as const;

function Heaters({ label }: { label: string }) {
  return (
    <Table aria-label={label} data-testid={`${label.toLowerCase()}-table`}>
      <Table.Head>
        <Table.Row>
          <Table.Header>Name</Table.Header>
          <Table.Header>State</Table.Header>
          <Table.Header numeric>Current</Table.Header>
          <Table.Header numeric>Target</Table.Header>
        </Table.Row>
      </Table.Head>
      <Table.Body>
        <Table.Row>
          <Table.Header scope="row">Hotend</Table.Header>
          <Table.Cell><Badge size="xs" accent="info" dot>Heating</Badge></Table.Cell>
          <Table.Cell numeric>215.4°C</Table.Cell>
          <Table.Cell numeric>215°C</Table.Cell>
        </Table.Row>
        <Table.Row>
          <Table.Header scope="row">Bed</Table.Header>
          <Table.Cell>Off</Table.Cell>
          <Table.Cell numeric>24.1°C</Table.Cell>
          <Table.Cell numeric>0°C</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table>
  );
}

export const PanelCase = () => {
  const [camera, setCamera] = useState(true);
  return (
    <main style={{ padding: 16 }}>
      <div style={frame}>
        <Panel data-testid="temps" title="Temperatures" icon={THERMOMETER} actions={<Button size="sm" variant="ghost">Presets</Button>} collapsible flush>
          <Heaters label="Temperatures" />
        </Panel>
      </div>
      <div style={frame}>
        <Panel data-testid="camera" title="Camera" collapsible flush open={camera} onOpenChange={setCamera}>
          <Heaters label="Camera" />
        </Panel>
        <Text data-testid="camera-state">{camera ? "open" : "folded"}</Text>
      </div>
      <div style={frame}>
        <Panel data-testid="notes" title="Notes" titleAs="h3" collapsible defaultOpen={false}>
          <Text>First line of the body.</Text>
          <Text>Second line of the body.</Text>
        </Panel>
      </div>
      <div style={frame}>
        <Panel data-testid="headless" aria-label="Headless">
          <Text>Only a body.</Text>
        </Panel>
      </div>
      <div style={frame}>
        <Panel data-testid="actions-only" aria-label="Actions only" actions={<Button size="sm" variant="ghost">Refresh</Button>}>
          <Text>A header with no title.</Text>
        </Panel>
      </div>
      <div style={{ ...frame, width: 320 }}>
        <Panel data-testid="narrow" title="Temperatures" icon={THERMOMETER} actions={<><Button size="sm" variant="ghost">Preset one</Button><Button size="sm" variant="ghost">Preset two</Button></>}>
          <Text>Wraps its actions under the title.</Text>
        </Panel>
      </div>
      <div style={frame}>
        <Panel data-testid="edged" title="Edged" shadow border>
          <Text>With a shadow and a border.</Text>
        </Panel>
      </div>
    </main>
  );
};
