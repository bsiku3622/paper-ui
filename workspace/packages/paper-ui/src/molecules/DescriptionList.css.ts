import { createVar } from "@vanilla-extract/css";

import { lineRule, tokens } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style, styleVariants } = layered("components");

const labelColumn = createVar();
const cellMin = createVar();

export const descriptionList = style({ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", margin: 0, minInlineSize: 0 });
export const descriptionRows = style({});
export const descriptionDivided = style({});
export const descriptionGrid = style({
  gridTemplateColumns: `repeat(auto-fit, minmax(min(${cellMin}, 100%), 1fr))`,
  gap: tokens.layout.gap.lg,
});

export const descriptionLabelWidth = styleVariants(tokens.shape.dimension.width, (width) => ({ vars: { [labelColumn]: width } }));
export const descriptionCellMin = styleVariants(tokens.shape.dimension.width, (width) => ({ vars: { [cellMin]: width } }));

export const descriptionItem = style({
  minInlineSize: 0,
  selectors: {
    [`${descriptionRows} > &`]: {
      display: "grid",
      gridTemplateColumns: `minmax(0, ${labelColumn}) minmax(0, 1fr)`,
      columnGap: tokens.layout.gap.md,
      paddingBlock: tokens.layout.gap.sm,
    },
    [`${descriptionRows} > &:first-child`]: { paddingBlockStart: 0 },
    [`${descriptionRows} > &:last-child`]: { paddingBlockEnd: 0 },
    [`${descriptionDivided} > & + &`]: lineRule({ side: "top" }),
    [`${descriptionGrid} > &`]: { display: "flex", flexDirection: "column", gap: tokens.layout.gap.xs },
  },
});

export const descriptionTerm = style({ minInlineSize: 0, overflowWrap: "anywhere" });
export const descriptionValue = style({ minInlineSize: 0, marginInlineStart: 0, overflowWrap: "anywhere" });
