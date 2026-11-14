import { Inline, Progress, Slider, Stack, Text } from "@studio-baeks/paper-ui";
import { ACCENTS, CONTROL_SIZES } from "@studio-baeks/paper-ui/tokens";
import { useState } from "react";

// The job bar of the printer console: the file name and its percent over one bar, shown only while a job runs.
function Job({ done }: { done: number }) {
  return (
    <Stack gap="xs" data-testid="job">
      <Inline justify="between" align="baseline">
        <Text variant="body" truncate>benchy.gcode</Text>
        <Text variant="caption" ink="secondary" numeric data-testid="job-percent">{`${done}%`}</Text>
      </Inline>
      <Progress variant="line" aria-label="Print progress" value={done} max={100} data-testid="job-bar" />
    </Stack>
  );
}

export const ProgressCase = () => {
  const [done, setDone] = useState(40);
  return (
    <Stack gap="md" padding="lg" width="20rem">
      {CONTROL_SIZES.map((size) => <Progress key={size} size={size} value={40} max={100} aria-label={`size ${size}`} data-testid={`progress-${size}`} />)}
      {CONTROL_SIZES.map((size) => <Slider key={size} size={size} defaultValue={40} aria-label={`slider ${size}`} data-testid={`slider-${size}`} />)}
      <Progress variant="line" value={40} max={100} aria-label="line" data-testid="progress-line" />
      {ACCENTS.map((accent) => <Progress key={accent} accent={accent} value={70} max={100} aria-label={`accent ${accent}`} data-testid={`progress-${accent}`} />)}
      <Progress value={0} max={100} aria-label="empty" data-testid="progress-empty" />
      <Progress value={100} max={100} aria-label="full" data-testid="progress-full" />
      <Progress aria-label="unknown" data-testid="progress-pending" />
      <Progress value={0.25} aria-label="native max" data-testid="progress-native" />
      <Job done={done} />
      <button type="button" data-testid="job-advance" onClick={() => setDone(80)}>advance</button>
    </Stack>
  );
};
