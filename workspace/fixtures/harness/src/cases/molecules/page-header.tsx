import { Box, Button, PageHeader, Stack } from "@studio-baeks/paper-ui";

const FILLED = {
  eyebrow: "Library",
  description: "Everything saved so far, in one place.",
  meta: <span>Updated today</span>,
};

const Back = ({ id }: { id: string }) => <Button variant="ghost" size="xs" shape="rounded" data-testid={`${id}-back`}>Home</Button>;
const Actions = ({ id }: { id: string }) => (
  <>
    <Button variant="hairline" shape="rounded" data-testid={`${id}-export`}>Export</Button>
    <Button shape="rounded" data-testid={`${id}-create`}>New</Button>
  </>
);

export default {
  name: "PageHeader",
  Sample: () => <PageHeader title="Page" />,
  Case: () => (
    <Stack gap="2xl" padding="lg">
      <PageHeader {...FILLED} title="Saved writing" back={<Back id="page" />} actions={<Actions id="page" />} data-testid="page-header" />
      <PageHeader {...FILLED} level="section" title="Recent" back={<Back id="section" />} actions={<Actions id="section" />} data-testid="section-header" />
      <PageHeader title="Bare" data-testid="bare-header" />
      <PageHeader title="Outline step" titleAs="h3" level="section" data-testid="h3-header" />
      <Box width={360} maxWidth="full" data-testid="ph-narrow">
        <PageHeader {...FILLED} title="Saved writing" back={<Back id="narrow" />} actions={<Actions id="narrow" />} data-testid="narrow-header" />
      </Box>
    </Stack>
  ),
};
