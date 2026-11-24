import { elevationStack, tokens } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style, styleVariants } = layered("components");

const gutter = tokens.layout.gutter;

export const toastRegion = style({
  position: "fixed",
  insetBlockEnd: 0,
  boxSizing: "border-box",
  display: "flex",
  flexDirection: "column",
  gap: tokens.layout.gap.sm,
  maxInlineSize: "100%",
  padding: gutter,
  paddingBlockEnd: `max(${gutter}, env(safe-area-inset-bottom))`,
  pointerEvents: "none",
  ...elevationStack("toast"),
});

export const toastPlacement = styleVariants({
  bottom: { insetInline: 0, alignItems: "center" },
  "bottom-end": { insetInlineEnd: 0, alignItems: "flex-end" },
});

export const toastCard = style({
  display: "flex",
  alignItems: "flex-start",
  gap: tokens.layout.gap.sm,
  boxSizing: "border-box",
  minInlineSize: 0,
  maxInlineSize: `min(100%, ${tokens.shape.measure.xs})`,
  pointerEvents: "auto",
});

export const toastIcon = style({
  display: "inline-flex",
  alignItems: "center",
  flexShrink: 0,
  blockSize: tokens.shape.control.height.xs,
});

export const toastBody = style({
  flex: "1 1 auto",
  minInlineSize: 0,
  minBlockSize: tokens.shape.control.height.xs,
  display: "flex",
  alignItems: "center",
  overflowWrap: "anywhere",
});

export const toastEnd = style({
  display: "flex",
  alignItems: "center",
  flexShrink: 0,
  gap: tokens.layout.gap.xs,
  marginInlineStart: "auto",
});
