import { createVar } from "@vanilla-extract/css";

import { tokens } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style, styleVariants } = layered("components");

export const statRoot = style({
  display: "flex",
  flexDirection: "column",
  gap: tokens.layout.gap.xs,
  minInlineSize: 0,
  margin: 0,
});

export const statTerm = style({ margin: 0 });

export const statDetail = style({
  display: "flex",
  flexDirection: "column",
  gap: tokens.layout.gap.xs,
  margin: 0,
  minInlineSize: 0,
});

export const statFigure = style({
  display: "flex",
  flexWrap: "wrap",
  alignItems: "baseline",
  columnGap: tokens.layout.gap.xs,
});

const cell = createVar();

export const statGroup = style({
  display: "grid",
  gridTemplateColumns: `repeat(auto-fit, minmax(min(${cell}, 100%), 1fr))`,
  margin: 0,
});

export const statGroupMin = styleVariants(tokens.shape.dimension.width, (width) => ({ vars: { [cell]: width } }));

export const statGroupGap = styleVariants(tokens.layout.gap, (gap) => ({ gap }));
