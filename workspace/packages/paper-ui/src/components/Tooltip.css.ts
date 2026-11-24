import { tokens } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style } = layered("components");

// A disabled control gets no pointer events in some engines, so a cover over it makes the wrapper hear the pointer instead.
export const tooltipWrapper = style({
  position: "relative",
  display: "inline-flex",
  selectors: { "&:has(> :disabled)::after": { content: '""', position: "absolute", inset: 0 } },
});
export const tooltipPanel = style({
  boxSizing: "border-box",
  inlineSize: "max-content",
  maxInlineSize: `min(${tokens.shape.dimension.width.lg}, 100%)`,
  overflowWrap: "anywhere",
});
