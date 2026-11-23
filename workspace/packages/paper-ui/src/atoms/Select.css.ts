import { controlVars } from "../primitives/control/Control.css";
import { iconSizeVar } from "../primitives/Icon.css";
import { stateStyle, tokens } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style } = layered("components");

export { inputWrap as selectWrap, inputTrigger as selectTrigger, inputNative as selectNative, inputArrow as selectArrow } from "./input-parts.css";

export const selectValue = style({
  display: "grid",
  gridTemplateAreas: '"value"',
  flexGrow: 1,
  minWidth: 0,
  justifyItems: "start",
});
export const selectLabel = style({
  gridArea: "value",
  minWidth: 0,
  maxWidth: "100%",
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});
export const selectSizer = style({ visibility: "hidden", selectors: { "&::before": { content: "attr(data-label)" } } });

export const selectListbox = style({
  display: "flex",
  flexDirection: "column",
  padding: tokens.shape.inset.xs,
  borderRadius: `calc(${controlVars.corner} + min(${controlVars.corner}, ${tokens.shape.inset.xs}))`,
  outline: "none",
});

export const selectOption = style([stateStyle.disabled, {
  display: "flex",
  alignItems: "center",
  flexShrink: 0,
  cursor: "pointer",
  userSelect: "none",
}]);
export const selectOptionLabel = style({
  flexGrow: 1,
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});
export const selectCheck = style({ flexShrink: 0, width: iconSizeVar, height: iconSizeVar });

export const selectGroupLabel = style({
  paddingInline: controlVars.inputInset,
  paddingBlockStart: tokens.shape.inset.sm,
  paddingBlockEnd: tokens.shape.inset.xs,
});
