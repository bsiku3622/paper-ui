import { globalStyle, style } from "@vanilla-extract/css";

import { stateStyle, tokens } from "@studio-baeks/paper-ui/tokens";

export const sheet = style({
  minWidth: 0,
  maxWidth: "100%",
  padding: tokens.shape.inset.xl,
  borderRadius: tokens.shape.radius.surface.lg,
  "@media": { print: { overflow: "visible" } },
});

export const sheetScroll = style([stateStyle.focusVisible, { minWidth: 0, overflowX: "auto" }]);

export const matrix = style({
  display: "grid",
  columnGap: tokens.layout.gap.lg,
  rowGap: tokens.layout.gap.md,
  alignItems: "center",
  justifyItems: "center",
  width: "max-content",
  "@media": { print: { width: "auto", columnGap: tokens.layout.gap.sm } },
});
export const rowHead = style({ justifySelf: "start" });

export const strip = style({ display: "flex", flexWrap: "wrap", alignItems: "flex-end", columnGap: tokens.layout.gap.lg, rowGap: tokens.layout.gap.md });
export const stripTop = style({ alignItems: "flex-start" });
export const stripCell = style({ display: "flex", flexDirection: "column", alignItems: "center", gap: tokens.layout.gap.sm, "@media": { print: { minWidth: 0, maxWidth: "100%" } } });

// Mono text breaks anywhere, and a table column shrinks to its shortest break, so a name or a value would be cut mid-word.
export const word = style({ whiteSpace: "nowrap" });

export const drawing = style({ display: "flex", justifyContent: "center" });
globalStyle(`${drawing} > *`, { minWidth: "max-content" });
globalStyle(`${drawing} > *`, { "@media": { print: { minWidth: 0, maxWidth: "100%" } } });
globalStyle(`${drawing} div`, { "@media": { print: { overflow: "visible" } } });
globalStyle(`${drawing} table`, { "@media": { print: { width: "100%" } } });

export const panelBody = style({ paddingBlock: tokens.shape.inset.lg });
export const note = style({ paddingInline: tokens.shape.inset.lg });
export const scroll = style({ minWidth: 0, overflowX: "auto" });
