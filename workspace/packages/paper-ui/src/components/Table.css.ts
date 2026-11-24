import { createVar, fallbackVar } from "@vanilla-extract/css";

import { STATE_TINT_PROPERTY, elevationStack, emphasisRule, lineRule, stateStyle, tokens, transition, typographyRule, type Density, type Space } from "../tokens";
import { layered } from "../tokens/layers.css";
import { tableStickyPaint } from "../primitives/paint/recipes.css";
import { contentInset } from "./inset.css";

const { style, styleVariants } = layered("components");

const blockPadding = createVar();
const DENSITY_SPACE = { compact: "xs", regular: "sm", comfortable: "md" } as const satisfies Record<Density, Space>;
const outer = fallbackVar(contentInset, tokens.shape.inset.md);

export const tableBox = style([stateStyle.focusVisible, { overflowX: "auto", maxInlineSize: "100%" }]);

export const tableInset = styleVariants(tokens.shape.inset, (inset) => ({ vars: { [contentInset]: inset } }));

export const tableRoot = style({
  inlineSize: "100%",
  borderCollapse: "separate",
  borderSpacing: 0,
});

export const tableDensity = styleVariants(DENSITY_SPACE, (space) => ({ vars: { [blockPadding]: tokens.shape.inset[space] } }));

export const tableRow = style({ transition: transition("hover", STATE_TINT_PROPERTY) });

const cell = {
  ...typographyRule("body"),
  textAlign: "start",
  verticalAlign: "middle",
  paddingBlock: blockPadding,
  paddingInline: tokens.shape.inset.md,
  ...lineRule({ side: "bottom" }),
  selectors: {
    "&:first-child": { paddingInlineStart: outer },
    "&:last-child": { paddingInlineEnd: outer },
    "tbody > tr:last-child > &": { borderBlockEndWidth: 0 },
  },
} as const;

export const tableCell = style(cell);

export const tableHeader = style([cell, {
  ...emphasisRule("medium"),
  whiteSpace: "nowrap",
  selectors: { [`${tableStickyPaint} > thead > tr > &`]: { position: "sticky", insetBlockStart: 0, ...elevationStack("sticky") } },
}]);

export const tableNumeric = style({ textAlign: "end", fontVariantNumeric: "tabular-nums", whiteSpace: "nowrap" });

export const tableTruncate = style({ maxInlineSize: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" });

export const tableSort = style({
  display: "inline-flex",
  alignItems: "center",
  verticalAlign: "middle",
  gap: tokens.layout.gap.xs,
  maxInlineSize: "100%",
  selectors: { [`${tableNumeric} > &`]: { flexDirection: "row-reverse" } },
});

export const tableSortIcon = style({ flexShrink: 0 });
