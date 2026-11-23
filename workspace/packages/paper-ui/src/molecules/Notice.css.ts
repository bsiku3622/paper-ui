import { tokens } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style } = layered("components");

// The hidden tone word is absolutely positioned: without a positioned root it would lay itself out against the page.
export const noticeRoot = style({
  position: "relative",
  display: "flex",
  alignItems: "flex-start",
  gap: tokens.layout.gap.sm,
});

export const noticeIcon = style({
  display: "inline-flex",
  alignItems: "center",
  flexShrink: 0,
  blockSize: tokens.typography.role.body.leading,
});

export const noticeBody = style({
  display: "flex",
  flexDirection: "column",
  flex: "1 1 auto",
  minInlineSize: 0,
});

export const noticeAction = style({ flexShrink: 0, marginInlineStart: "auto" });
