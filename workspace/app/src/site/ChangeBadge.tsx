import { Badge, VisuallyHidden } from "@studio-baeks/paper-ui";

import { useWords } from "./locale";
import type { ChangeStatus } from "./changes";

const ACCENT = { new: "success", mod: "info" } as const;
const TEXT = { new: "NEW", mod: "MOD" } as const;
const SPOKEN = { ko: { new: "새로 생김", mod: "바뀜" }, en: { new: "new", mod: "modified" } } as const;

export const useSpoken = (status: ChangeStatus | undefined) => {
  const words = useWords(SPOKEN);
  return status ? words[status] : undefined;
};

export const ChangeBadge = ({ status, silent = false }: { status: ChangeStatus; silent?: boolean }) => {
  const spoken = useSpoken(status);
  return (
    <Badge size="xs" variant="soft" accent={ACCENT[status]} aria-hidden={silent || undefined} data-testid="change-badge">
      {TEXT[status]}
      {silent ? null : <VisuallyHidden>{` (${spoken})`}</VisuallyHidden>}
    </Badge>
  );
};
