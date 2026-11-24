import { lineFrame, lineRule, tokens, transition } from "../tokens";
import { layered } from "../tokens/layers.css";
import { contentInset } from "./inset.css";

const { style } = layered("components");

const inset = tokens.shape.inset.lg;
const narrow = `not all and (min-width: ${tokens.layout.breakpoint.md})`;

export const panelRoot = style({ overflow: "hidden" });
export const panelEdge = style({ "@media": { "(forced-colors: active)": lineFrame() } });

export const panelHead = style({
  display: "flex",
  alignItems: "center",
  flexWrap: "wrap",
  gap: tokens.layout.gap.sm,
  boxSizing: "border-box",
  minBlockSize: `calc(${tokens.shape.control.height.sm} + ${tokens.layout.gap.sm} + ${tokens.layout.gap.sm})`,
  paddingBlock: tokens.layout.gap.xs,
  paddingInline: inset,
  "@media": { [narrow]: { paddingBlock: tokens.layout.gap.sm, rowGap: tokens.layout.gap.sm } },
});

export const panelHeadLine = style(lineRule({ side: "bottom" }));

export const panelTitle = style({
  display: "flex",
  alignItems: "center",
  gap: tokens.layout.gap.sm,
  flex: "1 1 auto",
  minInlineSize: `min(${tokens.shape.dimension.width.md}, 100%)`,
  "@media": { [narrow]: { minInlineSize: `min(${tokens.shape.dimension.width.sm}, 100%)` } },
});

export const panelIcon = style({ display: "inline-flex", flexShrink: 0 });

export const panelActions = style({ marginInlineStart: "auto" });

export const panelChevron = style({
  flexShrink: 0,
  transition: transition("state", "transform"),
  selectors: { '[aria-expanded="false"] &': { transform: "rotate(-90deg)" }, '[aria-expanded="false"]:dir(rtl) &': { transform: "rotate(90deg)" } },
});

export const panelBody = style({
  display: "flex",
  flexDirection: "column",
  gap: tokens.layout.gap.lg,
  padding: inset,
  selectors: { "&[hidden]": { display: "none" } },
});

export const panelBodyFlush = style({
  display: "flex",
  flexDirection: "column",
  vars: { [contentInset]: inset },
  selectors: { "&[hidden]": { display: "none" } },
});
