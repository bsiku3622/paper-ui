import { Box, Field, Select, SettingRow, Slider, Stack, Switch } from "@studio-baeks/paper-ui";

export default {
  name: "SettingRow",
  Sample: () => <SettingRow label="Row"><Switch /></SettingRow>,
  Case: () => (
    <Stack gap="lg" padding="lg" maxWidth="measure.md">
      <SettingRow.List data-testid="list">
        <SettingRow label="Sync" description="Keeps the copies equal." data-testid="row-switch">
          <Switch data-testid="control-switch" />
        </SettingRow>
        <SettingRow label="Theme" description="Follows the system by default." data-testid="row-select">
          <Select defaultValue="system" data-testid="control-select">
            <Select.Option value="system">System</Select.Option>
            <Select.Option value="light">Light</Select.Option>
            <Select.Option value="dark">Dark</Select.Option>
          </Select>
        </SettingRow>
        <SettingRow label="Volume">
          <Slider min={0} max={10} defaultValue={4} data-testid="control-slider" />
        </SettingRow>
      </SettingRow.List>
      <SettingRow label="Name" description="Shown to others." orientation="vertical" data-testid="row-vertical">
        <Field data-testid="control-field" />
      </SettingRow>
      <SettingRow label="Locked" disabled required>
        <Switch data-testid="control-disabled" />
      </SettingRow>
      <Box width={360} maxWidth="full" data-testid="narrow">
        <SettingRow label="A long name for a setting that needs room" description="Wraps the control beneath the name when the row is narrow." data-testid="row-narrow">
          <Select defaultValue="a" data-testid="control-narrow">
            <Select.Option value="a">A fairly long option</Select.Option>
            <Select.Option value="b">Another</Select.Option>
          </Select>
        </SettingRow>
      </Box>
    </Stack>
  ),
};
