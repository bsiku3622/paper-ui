import { Stack, Surface, Text, useResolvedTheme } from "@studio-baeks/paper-ui";

import { pick as inLocale, useSiteLocale, useWords } from "../site/locale";
import { SectionHeading } from "../site/SectionHeading";
import { STATE_LABELS, boardOf, drawBoardCell } from "./Boards";
import { normalized, type Entry, type State } from "./registry";
import { groundCard, type SheetGround } from "./Reference";
import * as r from "./reference.css";

const STRIP_WORDS = {
  ko: { states: "상태" },
  en: { states: "States" },
};

export const StateStrip = ({ entry, state, harness, ground }: { entry: Entry; state: State; harness: unknown; ground: SheetGround }) => {
  const { locale } = useSiteLocale();
  const w = useWords(STRIP_WORDS);
  const theme = useResolvedTheme();
  const board = boardOf(entry.slug);
  if (!board || board.states.length === 0) return null;
  return (
    <Stack as="section" gap="sm">
      <SectionHeading title={w.states} variant="label" />
      <Surface {...groundCard(ground, theme)} inert aria-hidden data-testid="state-strip">
        <div className={r.strip} data-sheet="strip">
          {board.states.map((group) => {
            const label = inLocale(STATE_LABELS[group], locale);
            const held = normalized(entry, { ...state, ...(group === "disabled" ? { disabled: true } : {}) });
            return (
              <div key={group} className={r.stripCell} data-state={group}>
                {drawBoardCell({ entry, board, harness, locale, held, group, name: `${entry.name} ${label}`, cell: `strip ${group}` })}
                <Text variant="caption" family="mono" ink="secondary">{label}</Text>
              </div>
            );
          })}
        </div>
      </Surface>
    </Stack>
  );
};
