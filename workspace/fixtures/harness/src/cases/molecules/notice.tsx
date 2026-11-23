import { Box, Button, Notice, Stack } from "@studio-baeks/paper-ui";
import { NOTICE_TONES } from "@studio-baeks/paper-ui/tokens";

const LONG = "The archive could not be refreshed because the remote copy changed while it was being read, so the two sides no longer agree about which entries are newer than the others.";

export default {
  name: "Notice",
  Sample: () => <Notice tone="info">Notice</Notice>,
  Case: () => (
    <Stack gap="md" padding="lg" maxWidth="measure.md">
      {NOTICE_TONES.map((tone) => (
        <Notice key={tone} tone={tone} title="Archive" action={<Button size="xs" variant="ghost" shape="rounded" data-testid={`notice-${tone}-action`}>Retry</Button>} data-testid={`notice-${tone}`}>
          The archive was refreshed.
        </Notice>
      ))}
      <Notice tone="error" live="off" data-testid="notice-off">The archive was refreshed.</Notice>
      <Box width={360} maxWidth="full" data-testid="notice-narrow">
        <Notice tone="warning" title="Out of date" action={<Button size="xs" variant="ghost" shape="rounded">Retry</Button>} data-testid="notice-long">{LONG}</Notice>
      </Box>
    </Stack>
  ),
};
