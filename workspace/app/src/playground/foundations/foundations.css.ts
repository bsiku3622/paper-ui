import { globalStyle, style, styleVariants, type ComplexStyleRule } from "@vanilla-extract/css";

import { SYSTEM_COLORS, CONTROL_SIZES, ELEVATIONS, SPACES, codeRule, lineRule, monoRule, presetRule, tokens, type ControlSize } from "@studio-baeks/paper-ui/tokens";

import { bar } from "./kit.css";
import type { PresetPath } from "./typography-roles";

const { shape, layout, color } = tokens;

const variantsOf = <K extends string>(keys: readonly K[], rule: (key: K) => ComplexStyleRule): Record<K, string> =>
  styleVariants(Object.fromEntries(keys.map((key) => [key, rule(key)])) as Record<K, ComplexStyleRule>) as Record<K, string>;

export const specimen = style({ margin: 0, minWidth: 0 });
export const familyName = style({ whiteSpace: "nowrap" });
export const presetSample = style({ display: "block" });
const PRESET_RULES: Record<PresetPath, (size: ControlSize) => ComplexStyleRule> = {
  button: (size) => presetRule("button", size),
  field: (size) => presetRule("field", size),
  textarea: (size) => presetRule("textarea", size),
  badge: () => presetRule("badge"),
};
export const codeSample = { inline: style(codeRule("inline")), compact: style(codeRule("compact")), block: style(codeRule("block")) };
export const presetFont = Object.fromEntries(
  Object.entries(PRESET_RULES).map(([path, rule]) => [path, variantsOf(CONTROL_SIZES, rule)]),
) as Record<PresetPath, Record<ControlSize, string>>;

export const spaceBar = variantsOf(SPACES, (step) => [bar, { width: shape.inset[step] }]);
const radiusBase = style({ width: shape.dimension.width.xs, height: shape.control.height.lg, ...lineRule(), background: color.bg.sunken });
export const radiusSample = styleVariants(
  {
    "control.xs": shape.radius.control.xs,
    "control.sm": shape.radius.control.sm,
    "control.md": shape.radius.control.md,
    "control.lg": shape.radius.control.lg,
    "control.xl": shape.radius.control.xl,
    "small.xs": shape.radius.small.xs,
    "small.sm": shape.radius.small.sm,
    "small.md": shape.radius.small.md,
    "small.lg": shape.radius.small.lg,
    "small.xl": shape.radius.small.xl,
    selection: shape.radius.selection,
    "surface.sm": shape.radius.surface.sm,
    "surface.md": shape.radius.surface.md,
    "surface.lg": shape.radius.surface.lg,
    text: shape.radius.text,
    pill: shape.radius.pill,
    full: shape.radius.full,
  },
  (borderRadius) => [radiusBase, { borderRadius }],
);
const strokeBase = style({ width: shape.dimension.width.sm, background: color.ink.primary });
export const strokeLine = styleVariants({ border: shape.stroke.border, emphasis: shape.stroke.emphasis }, (height) => [strokeBase, { height }]);
const focusBase = style({ width: shape.control.height.md, height: shape.control.height.sm, borderRadius: shape.radius.control.sm, ...lineRule(), margin: shape.inset.md });
const tripled = (length: string) => `calc(${length} + ${length} + ${length})`;
export const focusBox = styleVariants({
  width: { outline: `${tripled(shape.focus.width)} solid ${color.interaction.focus}`, outlineOffset: 0 },
  offset: { outline: `${shape.focus.width} solid ${color.interaction.focus}`, outlineOffset: tripled(shape.focus.offset) },
}, (ring) => [focusBase, ring]);
export const targetBox = style({ width: shape.target.min, height: shape.target.min, borderRadius: shape.radius.control.xs, ...lineRule(), background: color.bg.sunken });
const controlBase = style({ width: shape.dimension.width.sm, ...lineRule(), background: color.bg.sunken });
export const controlBox = variantsOf(CONTROL_SIZES, (size) => [controlBase, { height: shape.control.height[size], borderRadius: shape.radius.control[size] }]);
export const rule = style({ fontFamily: monoRule().fontFamily, fontSize: tokens.typography.role.caption.size, color: color.ink.secondary });
export const recipeSample = style({ display: "flex", alignItems: "center", minHeight: shape.control.height.lg, minWidth: 0 });

export const zStack = style({ position: "relative", height: shape.control.height.sm, width: shape.dimension.width.sm });
export const zLayer = style({
  position: "absolute",
  insetBlockStart: 0,
  width: shape.control.height.md,
  height: shape.control.height.sm,
  borderRadius: shape.radius.surface.sm,
  ...lineRule(),
  background: color.bg.raised,
  selectors: Object.fromEntries(ELEVATIONS.map((_, index) => [`&:nth-child(${index + 1})`, { insetInlineStart: `calc(${shape.inset.md} * ${index})`, ...(index % 2 === 1 ? { background: color.bg.sunken } : {}) }])),
});
export const elevationStage = style({ display: "flex", justifyContent: "center", padding: shape.inset.md, borderRadius: shape.radius.surface.sm, background: color.bg.canvas, isolation: "isolate" });
export const elevationCard = style({ display: "flex", alignItems: "center", justifyContent: "center", width: "100%", height: shape.control.height.lg, borderRadius: shape.radius.surface.md, ...lineRule(), background: color.bg.raised });
export const gapSample = style({ display: "flex" });
export const gapOf = variantsOf(SPACES, (step) => ({ gap: layout.gap[step] }));
export const gutterFrame = style({ display: "flex", width: shape.dimension.width.sm, padding: layout.gutter, borderRadius: shape.radius.surface.sm, ...lineRule(), background: color.bg.sunken });
globalStyle(`${gapSample} > span, ${gutterFrame} > span`, { display: "block", height: shape.control.height.sm, borderRadius: shape.radius.control.sm, background: color.accent.primary.solid });
globalStyle(`${gapSample} > span`, { width: shape.control.height.md });
globalStyle(`${gutterFrame} > span`, { flex: 1 });

const dot = shape.inset.md;
export const easingSpecimen = style({ display: "grid", gridTemplateColumns: `${shape.dimension.width.xs} 1fr`, alignItems: "center", gap: layout.gap.md });
export const pulseDot = style({ display: "inline-block", width: dot, height: dot, borderRadius: shape.radius.full, background: color.accent.info.solid, "@media": { "(forced-colors: active)": { forcedColorAdjust: "none", background: SYSTEM_COLORS.canvasText } } });
export const presence = style({ display: "flex", alignItems: "center", gap: layout.gap.md, isolation: "isolate" });
export const themeSwap = style({ display: "flex", alignItems: "center", gap: layout.gap.md });
export const presenceIdle = style({ visibility: "hidden" });
export const revealSpecimen = style({ display: "flex", alignItems: "center", gap: layout.gap.md });
