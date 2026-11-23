import { useLocation } from "react-router-dom";

import { Inline, Stack, Text } from "@studio-baeks/paper-ui";

import { ChangeBadge } from "./ChangeBadge";
import { changeStatus } from "./changes";

export const PageHeader = ({ group, name, description }: { group: string; name: string; description?: string }) => {
  const status = changeStatus(useLocation().pathname);
  return (
    <Stack gap="sm">
      <Inline gap="xs" align="center">
        <Text variant="caption" ink="tertiary">{group}</Text>
        <Text variant="caption" ink="tertiary">/</Text>
        <Text variant="caption" ink="secondary">{name}</Text>
        {status ? <ChangeBadge status={status} /> : null}
      </Inline>
      <Text as="h1" variant="display" strong>{name}</Text>
      {description ? <Text variant="lead" ink="secondary">{description}</Text> : null}
    </Stack>
  );
};
