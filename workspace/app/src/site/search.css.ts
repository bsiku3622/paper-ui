import { style } from "@vanilla-extract/css";

import { tokens } from "@studio-baeks/paper-ui/tokens";

export const list = style({
  blockSize: tokens.shape.dimension.height.xl,
  overflowY: "auto",
  overscrollBehavior: "contain",
  marginInline: `calc(${tokens.shape.inset.sm} * -1)`,
  paddingInline: tokens.shape.inset.sm,
});

export const groupLabel = style({ paddingInline: tokens.shape.control.inset.button.sm, paddingBlock: tokens.shape.inset.sm });

export const rowTitle = style({ minInlineSize: 0, flex: "1 1 auto" });
export const rowWhere = style({ flex: "none" });
