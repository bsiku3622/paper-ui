import { Field, FormField, SegmentControl, Stack, Textarea } from "@studio-baeks/paper-ui";
import { useState } from "react";

export const FormsCase = () => {
  const [value, setValue] = useState("one");
  return (
    <Stack gap="lg" padding="lg" width="24rem">
      <Textarea aria-label="auto" autosize rows={2} data-testid="auto" defaultValue="" />
      <Textarea aria-label="auto capped" autosize rows={1} style={{ maxHeight: 100 }} data-testid="auto-capped" />
      <Textarea aria-label="auto controlled" autosize rows={1} value={value} onChange={(event) => setValue(event.target.value)} data-testid="auto-controlled" />
      <button type="button" data-testid="auto-set" onClick={() => setValue("a\nb\nc\nd\ne")}>set</button>
      <Textarea aria-label="plain" rows={2} data-testid="plain" />
      <FormField label="Name" required data-testid="field-required"><Field /></FormField>
      <FormField label="Nickname" data-testid="field-optional"><Field /></FormField>
      <FormField label="Range" description="How far back to look" invalid error="Pick a range" data-testid="field-range">
        <SegmentControl defaultValue="week" variant="outline" shape="rounded">
          <SegmentControl.Item value="day">Day</SegmentControl.Item>
          <SegmentControl.Item value="week">Week</SegmentControl.Item>
        </SegmentControl>
      </FormField>
    </Stack>
  );
};
