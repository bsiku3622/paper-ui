import { globalStyle, style, styleVariants } from "@vanilla-extract/css";

import { SURFACE_FILLS, codeRule, focusRing, lineRule, tokens } from "@studio-baeks/paper-ui/tokens";

import { navHeight } from "../site/shell.css";

const BP = tokens.layout.breakpoint;
const narrow = `screen and (max-width: ${BP.lg})`;

export const detailBody = style({
  display: "grid",
  gridTemplateColumns: `minmax(0, 1fr) ${tokens.shape.dimension.width.lg}`,
  gap: tokens.layout.gap.xl,
  alignItems: "start",
  "@media": {
    [narrow]: { gridTemplateColumns: "minmax(0, 1fr)" },
    print: { display: "block" },
  },
});

// minWidth 0 lets the column shrink, so wide code scrolls inside it.
export const previewColumn = style({ minWidth: 0 });

export const propsPanel = style({
  top: `calc(${navHeight} + ${tokens.layout.gap.xl})`,
  "@media": { [narrow]: { position: "static" }, print: { display: "none" } },
});

export const previewToolbar = style({ "@media": { print: { display: "none" } } });
export const previewFrame = style({ position: "relative" });
export const previewStage = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  minHeight: tokens.shape.dimension.height.lg,
  padding: tokens.shape.inset["2xl"],
  paddingTop: `calc(${tokens.layout.gap.sm} + ${tokens.shape.control.height.xs} + ${tokens.layout.gap.sm})`,
  borderRadius: tokens.shape.radius.surface.lg,
  overflow: "auto",
  isolation: "isolate",
  "@media": { print: { overflow: "visible", paddingInline: tokens.shape.inset.md } },
});
globalStyle(`${previewStage} div, ${previewStage} table`, { "@media": { print: { overflow: "visible", maxWidth: "100%" } } });
globalStyle(`${previewStage} table`, { "@media": { print: { width: "100%" } } });
export const previewStageTrack = style({ background: tokens.color.control.track });

export const surfaceSwitcher = style({
  position: "absolute",
  top: tokens.layout.gap.sm,
  left: tokens.layout.gap.sm,
  display: "flex",
  gap: tokens.layout.gap.xs,
  "@media": { print: { display: "none" } },
});
const PREVIEW_BACKGROUNDS = [...SURFACE_FILLS, "track"] as const;
export const surfaceButton = styleVariants(
  Object.fromEntries(PREVIEW_BACKGROUNDS.map((background) => [background, { background: background === "track" ? tokens.color.control.track : tokens.color.bg[background] }])) as Record<(typeof PREVIEW_BACKGROUNDS)[number], { background: string }>,
  (face) => ({
    display: "grid",
    placeItems: "center",
    width: tokens.shape.control.height.xs,
    height: tokens.shape.control.height.xs,
    padding: 0,
    ...lineRule(),
    borderRadius: tokens.shape.radius.full,
    color: tokens.color.ink.primary,
    cursor: "pointer",
    ...face,
    selectors: {
      '&[aria-pressed="true"]': { borderColor: tokens.color.border.strong },
    },
    "@media": { "(hover: hover)": { selectors: { "&:hover": { borderColor: tokens.color.border.hover } } } },
  }),
);

export const previewStageFlush = style({
  justifyContent: "stretch",
  minHeight: "auto",
  padding: `${tokens.shape.control.height.lg} 0 0`,
  border: 0,
  borderRadius: 0,
});

export const previewSized = styleVariants({
  "390": { maxWidth: "390px" },
  "768": { maxWidth: "768px" },
}, (size) => ({ width: "100%", marginInline: "auto", containerType: "inline-size", ...size }));
export const previewEdge = style({ ...lineRule(), borderColor: tokens.color.border.base });

export const compare = style({
  display: "grid",
  gridTemplateColumns: `repeat(auto-fit, minmax(${tokens.shape.dimension.width.lg}, 1fr))`,
  gap: tokens.layout.gap.lg,
  alignItems: "start",
});
export const compareCell = style({ minWidth: 0 });

export const codeBlock = style({
  overflow: "hidden",
});

export const codeEditor = style({
  display: "block",
  width: "100%",
  minHeight: tokens.shape.dimension.height.xl,
  boxSizing: "border-box",
  resize: "vertical",
  margin: 0,
  paddingBlock: tokens.shape.inset.xl,
  paddingInline: tokens.shape.inset.lg,
  border: 0,
  outline: 0,
  background: "transparent",
  overflowX: "auto",
  ...codeRule("block"),
  fontStyle: "normal",
  color: tokens.color.ink.primary,
  tabSize: 2,
});

export const codeImports = style({ margin: 0, paddingInline: tokens.shape.inset.lg, paddingBottom: tokens.shape.inset.md, whiteSpace: "pre-wrap", overflowWrap: "anywhere" });

export const codeBlockError = style({ ...lineRule(), borderColor: tokens.color.accent.error.soft });
export const codeError = style({ display: "block", paddingInline: tokens.shape.inset.lg, paddingBottom: tokens.shape.inset.sm });
export const codeNote = style({ display: "block", paddingInline: tokens.shape.inset.lg, paddingBottom: tokens.shape.inset.sm });

globalStyle(`${codeBlock} pre`, {
  margin: 0,
  paddingBlock: tokens.shape.inset.xl,
  paddingInline: tokens.shape.inset.lg,
  overflowX: "auto",
  ...codeRule("block"),
  fontStyle: "normal",
  color: tokens.color.ink.primary,
  tabSize: 2,
  "@media": { print: { overflow: "visible", whiteSpace: "pre-wrap", overflowWrap: "anywhere" } },
});

globalStyle(`${codeBlock} pre:focus-visible`, { ...focusRing, outlineOffset: `calc(0px - ${tokens.shape.focus.offset})` });

export const codeActions = style({
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-end",
  gap: tokens.layout.gap.xs,
  padding: `${tokens.layout.gap.sm} ${tokens.layout.gap.sm} 0`,
  "@media": { print: { display: "none" } },
});
export const codeEdit = style({ minWidth: tokens.shape.control.height.sm });
