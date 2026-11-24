import { controlVars } from "../primitives/control/Control.css";
import { iconSizeVar } from "../primitives/Icon.css";
import { tokens } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style } = layered("components");

export const menuSlot = style({ display: "inline-flex", flexShrink: 0, alignItems: "center", justifyContent: "center", inlineSize: iconSizeVar, blockSize: iconSizeVar });
export const menuPanel = style({
  display: "flex",
  flexDirection: "column",
  outline: "none",
  maxInlineSize: `min(${tokens.shape.dimension.width.xl}, calc(100% - ${tokens.layout.gutter} - ${tokens.layout.gutter}))`,
});
// A row without an icon keeps the slot's room only while another row of the menu has a slot, so the text starts at one place.
export const menuPad = style({ display: "none", flexShrink: 0, inlineSize: iconSizeVar, selectors: { [`${menuPanel}:has(${menuSlot}) &`]: { display: "block" } } });
export const menuLabel = style({ flexGrow: 1, minInlineSize: 0, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textAlign: "start" });
export const menuHint = style({ flexShrink: 0 });
export const menuHeading = style({ paddingInline: controlVars.buttonInset, paddingBlockStart: tokens.shape.inset.sm, paddingBlockEnd: tokens.shape.inset.xs });
