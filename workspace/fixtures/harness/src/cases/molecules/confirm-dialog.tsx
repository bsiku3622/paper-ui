import { Button, ConfirmDialog, Dialog, Inline, PaperProvider, Stack } from "@studio-baeks/paper-ui";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default {
  name: "ConfirmDialog",
  Sample: () => <ConfirmDialog title="Sure?" trigger={<Button as={Dialog.Trigger}>Open</Button>} />,
  Case: () => {
    const locale = new URLSearchParams(window.location.search).get("locale") ?? undefined;
    const tree = (
    <Stack gap="md" padding="lg">
      <Inline gap="sm" wrap>
        <ConfirmDialog
          title="Delete the entry?"
          description="This cannot be undone."
          tone="danger"
          confirmLabel="Delete"
          onConfirm={() => wait(400)}
          trigger={<Button as={Dialog.Trigger} data-testid="open-danger" variant="hairline" accent="error">Danger</Button>}
        />
        <ConfirmDialog
          title="Save the entry?"
          onConfirm={() => wait(400)}
          trigger={<Button as={Dialog.Trigger} data-testid="open-default" variant="hairline">Default</Button>}
        />
        <ConfirmDialog
          title="Send the entry?"
          onConfirm={async () => {
            await wait(400);
            throw new Error("rejected");
          }}
          trigger={<Button as={Dialog.Trigger} data-testid="open-failing" variant="hairline">Failing</Button>}
        />
        <ConfirmDialog
          title="Wait for the entry?"
          onConfirm={() => new Promise(() => undefined)}
          trigger={<Button as={Dialog.Trigger} data-testid="open-hanging" variant="hairline">Hanging</Button>}
        />
      </Inline>
    </Stack>
    );
    return locale ? <PaperProvider locale={locale}>{tree}</PaperProvider> : tree;
  },
};
