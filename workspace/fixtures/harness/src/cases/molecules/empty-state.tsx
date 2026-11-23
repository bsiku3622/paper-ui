import { Box, Button, EmptyState, Icon, Panel, Table } from "@studio-baeks/paper-ui";

const FILE = <Icon><path d="M7 3h7l4 4v14H7z" /><path d="M14 3v4h4" /></Icon>;
const LONG = "Nothing in the archive matches the filter you chose, and no entry from before the last refresh is kept either, so there is nothing to list.";

export default {
  name: "EmptyState",
  Sample: () => <EmptyState title="Nothing here" />,
  Case: () => (
    <Box padding="lg" maxWidth="measure.md">
      <EmptyState data-testid="empty-md" icon={FILE} title="No drafts yet" description="A draft you start shows up here." action={<Button size="sm" shape="rounded" data-testid="empty-md-action">New draft</Button>} />
      <EmptyState data-testid="empty-sm" size="sm" icon={FILE} title="No drafts" description="Start one." />
      <EmptyState data-testid="empty-h3" titleAs="h3" title="Heading title" />
      <EmptyState data-testid="empty-div" titleAs="div" title="Block title" />
      <Panel title="Drafts">
        <EmptyState data-testid="empty-panel" title="No drafts yet" description="A draft you start shows up here." />
      </Panel>
      <Box width={360} maxWidth="full" data-testid="empty-narrow">
        <Table aria-label="Entries">
          <Table.Head>
            <Table.Row>
              <Table.Header>Name</Table.Header>
              <Table.Header>State</Table.Header>
            </Table.Row>
          </Table.Head>
          <Table.Body>
            <Table.Row>
              <Table.Cell colSpan={2}>
                <EmptyState data-testid="empty-cell" size="sm" title="No entries" description={LONG} />
              </Table.Cell>
            </Table.Row>
          </Table.Body>
        </Table>
      </Box>
    </Box>
  ),
};
