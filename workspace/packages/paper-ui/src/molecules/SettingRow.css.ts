import { lineRule, tokens } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style } = layered("components");

export const settingRowRoot = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  columnGap: tokens.layout.gap.lg,
  rowGap: tokens.layout.gap.sm,
  paddingBlock: tokens.shape.inset.md,
});

export const settingRowVertical = style({
  flexDirection: "column",
  flexWrap: "nowrap",
  alignItems: "stretch",
});

export const settingRowRuled = style({
  ...lineRule({ side: "bottom" }),
  selectors: { "&:last-child": { borderBlockEndWidth: 0 } },
});

export const settingRowText = style({
  display: "flex",
  flexDirection: "column",
  gap: tokens.layout.gap.xs,
  flex: "1 1 auto",
  minInlineSize: `min(${tokens.shape.dimension.width.md}, 100%)`,
});

export const settingRowControl = style({
  display: "flex",
  alignItems: "center",
  flex: "0 0 auto",
  minInlineSize: 0,
  maxInlineSize: "100%",
});

export const settingRowList = style({
  display: "block",
  listStyle: "none",
  margin: 0,
  padding: 0,
});
