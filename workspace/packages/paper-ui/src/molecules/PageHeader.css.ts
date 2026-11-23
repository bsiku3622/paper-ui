import { tokens } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style } = layered("components");

const narrow = `not all and (min-width: ${tokens.layout.breakpoint.md})`;

export const pageHeaderRoot = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "flex-end",
  justifyContent: "space-between",
  columnGap: tokens.layout.gap.lg,
  rowGap: tokens.layout.gap.md,
});

export const pageHeaderMain = style({
  display: "flex",
  flexDirection: "column",
  alignItems: "flex-start",
  gap: tokens.layout.gap.sm,
  flex: `1 1 min(${tokens.shape.measure.xs}, 100%)`,
  minInlineSize: 0,
  "@media": { [narrow]: { flexBasis: "100%" } },
});

export const pageHeaderText = style({
  display: "flex",
  flexDirection: "column",
  alignSelf: "stretch",
  gap: tokens.layout.gap.xs,
  minInlineSize: 0,
});

export const pageHeaderMeta = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  columnGap: tokens.layout.gap.md,
  rowGap: tokens.layout.gap.xs,
});

export const pageHeaderActions = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: tokens.layout.gap.sm,
});
