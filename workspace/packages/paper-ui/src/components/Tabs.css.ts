import { tokens } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style } = layered("components");

export const tabsIcon = style({ display: "inline-flex", flexShrink: 0, alignItems: "center" });
export const tabsCount = style({ marginInlineStart: tokens.shape.control.gap });
export const tabsRow = style({ display: "flex", inlineSize: "100%" });
export const tabsPanel = style({ paddingBlockStart: tokens.layout.gap.md, selectors: { "&[hidden]": { display: "none" } } });
