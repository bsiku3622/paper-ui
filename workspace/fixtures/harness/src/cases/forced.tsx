import { Calendar, DatePicker, Panel, RangeCalendar, SegmentControl, Select, Slider } from "@studio-baeks/paper-ui";

const ITEMS = [["a", "One"], ["b", "Two"], ["c", "Three"]] as const;
const segment = (variant: "track" | "outline" | "underline", disabled = false) => (
  <SegmentControl aria-label={variant} variant={variant} defaultValue="b" disabled={disabled} data-testid={`forced-segment-${variant}${disabled ? "-disabled" : ""}`}>
    {ITEMS.map(([value, label]) => <SegmentControl.Item key={value} value={value}>{label}</SegmentControl.Item>)}
  </SegmentControl>
);

export const ForcedCase = () => (
  <main style={{ display: "grid", gap: 16, padding: 16, width: 360 }}>
    <Slider aria-label="plain" defaultValue={30} data-testid="forced-slider" />
    <Slider aria-label="origin" defaultValue={80} origin={50} data-testid="forced-slider-origin" />
    <div dir="rtl"><Slider aria-label="rtl" defaultValue={30} data-testid="forced-slider-rtl" /></div>
    <Slider aria-label="off" defaultValue={30} disabled data-testid="forced-slider-disabled" />
    <Slider aria-label="origin off" defaultValue={80} origin={50} disabled data-testid="forced-slider-origin-disabled" />
    {segment("track")}
    {segment("track", true)}
    {segment("outline", true)}
    {segment("outline")}
    {segment("underline")}
    <Calendar aria-label="day" defaultValue="2026-11-20" data-testid="forced-calendar" />
    <Calendar aria-label="today" data-testid="forced-calendar-today" />
    <Calendar aria-label="off" defaultValue="2026-11-20" isDateUnavailable={(date) => date === "2026-11-20"} data-testid="forced-calendar-disabled" />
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
