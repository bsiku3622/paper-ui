import { CONTROL_SIZES, tokens } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style, styleVariants } = layered("components");

export const pagerList = style({ flexWrap: "nowrap" });

export const pagerNumber = styleVariants(Object.fromEntries(CONTROL_SIZES.map((size) => [size, { minInlineSize: tokens.shape.control.height[size], paddingInline: 0 }])) as Record<(typeof CONTROL_SIZES)[number], { minInlineSize: string; paddingInline: number }>);

export const pagerGap = styleVariants(Object.fromEntries(CONTROL_SIZES.map((size) => [size, {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  minInlineSize: tokens.shape.control.height[size],
  blockSize: tokens.shape.control.height[size],
}])) as Record<(typeof CONTROL_SIZES)[number], { display: string; alignItems: string; justifyContent: string; minInlineSize: string; blockSize: string }>);

export const pagerChevron = style({ selectors: { "&:dir(rtl)": { transform: "rotate(180deg)" } } });
