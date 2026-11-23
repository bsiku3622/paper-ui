import type { ReactNode } from "react";

import { Button, Inline, Text } from "@studio-baeks/paper-ui";

import { useWords, type Bilingual } from "../site/locale";
import type { Entry, State } from "./registry";
import { PreviewPane, type PaneProps } from "./PreviewToolbar";
import { diffState, type PreviewTheme } from "./urlState";
import * as s from "./detail.css";

const COMPARE_WORDS = {
  ko: { pinned: "고정", live: "현재", same: "고정한 것과 같습니다", swap: "맞바꾸기", unpin: "고정 해제", compare: "고정한 미리보기와 현재 미리보기" },
  en: { pinned: "Pinned", live: "Live", same: "Same as the pin", swap: "Swap", unpin: "Unpin", compare: "Pinned and live previews" },
} as const satisfies Bilingual<Record<string, string>>;

export type Pin = { state: State; theme: PreviewTheme };

export const PinnedPane = ({ entry, ...rest }: Omit<PaneProps, "harness">) => {
  const { useHarness } = entry;
  const harness = useHarness();
  return <div inert><PreviewPane entry={entry} harness={harness} {...rest} /></div>;
};

const shown = (changes: ReturnType<typeof diffState>, side: "pinned" | "live") =>
  changes.map((change) => (side === "pinned" ? `${change.label}: ${change.from}` : `${change.label}: ${change.from} → ${change.to}`)).join(" · ");

export const Caption = ({ entry, pin, state, theme, side }: { entry: Entry; pin: Pin; state: State; theme: PreviewTheme; side: "pinned" | "live" }) => {
  const w = useWords(COMPARE_WORDS);
  const changes = [
    ...diffState(entry, pin.state, state),
    ...(pin.theme === theme ? [] : [{ key: "theme", label: "theme", from: pin.theme, to: theme }]),
  ];
  return (
    <Text variant="caption" ink="secondary" data-testid={`compare-caption-${side}`}>
      <Text as="span" variant="caption" ink="primary">{side === "pinned" ? w.pinned : w.live}</Text>
      {" · "}
      {changes.length === 0 ? w.same : shown(changes, side)}
    </Text>
  );
};

export const CompareBar = ({ onSwap, onUnpin }: { onSwap: () => void; onUnpin: () => void }) => {
  const w = useWords(COMPARE_WORDS);
  return (
    <Inline gap="xs" align="center">
      <Button variant="muted" size="sm" shape="rounded" onClick={onSwap}>{w.swap}</Button>
      <Button variant="muted" size="sm" shape="rounded" onClick={onUnpin}>{w.unpin}</Button>
    </Inline>
  );
};

export const CompareCell = ({ children, caption }: { children: ReactNode; caption?: ReactNode }) => (
  <div className={s.compareCell}>
    {children}
    {caption}
  </div>
);
