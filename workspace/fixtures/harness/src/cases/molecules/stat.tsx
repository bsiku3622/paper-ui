import { Box, Panel, Stack, Stat } from "@studio-baeks/paper-ui";
import { STAT_SIZES } from "@studio-baeks/paper-ui/tokens";

const Cells = () => (
  <>
    <Stat label="Throughput" value="12.4" unit="MB/s" note="+3% from last week" tone="success" />
    <Stat label="Latency" value="38" unit="ms" />
    <Stat label="Pending requests" value="7" note="2 older than a day" tone="warning" />
    <Stat label="Errors" value="0" />
  </>
);

export default {
  name: "Stat",
  Sample: () => <Stat label="Stat" value="1" />,
  Case: () => (
    <Stack gap="lg" padding="lg">
      <Stack gap="md">
        {STAT_SIZES.map((size) => (
          <Stat key={size} size={size} label={`Size ${size}`} value="1,284" unit="items" data-testid={`stat-${size}`} />
        ))}
        <Stat label="Throughput" value="12.4" unit="MB/s" note="+3% from last week" tone="success" data-testid="stat-tone" />
      </Stack>
      <Panel title="Connection" data-testid="stat-panel">
        <Stat.Group data-testid="stat-group"><Cells /></Stat.Group>
      </Panel>
      <Box width={360} maxWidth="full" data-testid="stat-narrow">
        <Stat.Group data-testid="stat-narrow-group"><Cells /></Stat.Group>
      </Box>
    </Stack>
  ),
};
