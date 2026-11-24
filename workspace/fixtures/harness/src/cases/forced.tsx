import { DatePicker, Panel, RangeCalendar, SegmentControl, Select, Slider } from "@studio-baeks/paper-ui";

const ITEMS = [["a", "One"], ["b", "Two"], ["c", "Three"]] as const;
const segment = (variant: "track" | "outline" | "underline") => (
  <SegmentControl aria-label={variant} variant={variant} defaultValue="b" data-testid={`forced-segment-${variant}`}>
    {ITEMS.map(([value, label]) => <SegmentControl.Item key={value} value={value}>{label}</SegmentControl.Item>)}
  </SegmentControl>
);

export const ForcedCase = () => (
  <main style={{ display: "grid", gap: 16, padding: 16, width: 360 }}>
    <Slider aria-label="plain" defaultValue={30} data-testid="forced-slider" />
    <Slider aria-label="origin" defaultValue={80} origin={50} data-testid="forced-slider-origin" />
    <div dir="rtl"><Slider aria-label="rtl" defaultValue={30} data-testid="forced-slider-rtl" /></div>
    {segment("track")}
    {segment("outline")}
    {segment("underline")}
    <RangeCalendar aria-label="range" defaultValue={{ start: "2026-11-05", end: "2026-11-12" }} data-testid="forced-range" />
    <DatePicker aria-label="date" defaultValue="2026-11-20" />
    <Select aria-label="choice" defaultValue="a" data-testid="forced-select">
      <Select.Option value="a">Alpha</Select.Option>
      <Select.Option value="b">Beta</Select.Option>
    </Select>
    <Panel aria-label="plain panel">Panel body</Panel>
    <Panel aria-label="top panel" border="top" data-testid="forced-panel-top">Top body</Panel>
  </main>
);
