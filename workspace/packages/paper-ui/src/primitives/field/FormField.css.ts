import { SHAPE_RECIPES, SYSTEM_COLORS, tokens } from "../../tokens";
import { layered } from "../../tokens/layers.css";

const { style } = layered("components");

export const formField = style({ display: "flex", flexDirection: "column", gap: tokens.layout.gap.xs, minWidth: 0 });

// A background is painted away under forced colours, so the dot keeps the OS's text colour there.
export const formFieldRequired = style({
  display: "inline-block",
  width: SHAPE_RECIPES.badge.dot,
  height: SHAPE_RECIPES.badge.dot,
  marginInlineStart: tokens.layout.gap.xs,
  verticalAlign: "middle",
  borderRadius: tokens.shape.radius.full,
  background: "currentColor",
  "@media": { "(forced-colors: active)": { forcedColorAdjust: "none", background: SYSTEM_COLORS.canvasText } },
});
