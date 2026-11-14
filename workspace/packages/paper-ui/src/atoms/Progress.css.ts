import { SHAPE_RECIPES, tokens, transition } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style } = layered("components");

const rounded = { borderRadius: tokens.shape.radius.full } as const;

export const progressRoot = style({
  appearance: "none",
  display: "block",
  flexShrink: 0,
  width: "100%",
  margin: 0,
  padding: 0,
  border: 0,
  overflow: "hidden",
  ...rounded,
  selectors: {
    "&::-webkit-progress-bar": rounded,
    "&::-webkit-progress-value": { ...rounded, transition: transition("state", "width") },
    "&::-moz-progress-bar": rounded,
  },
});

export const progressLine = style({ height: SHAPE_RECIPES.progress.line });
