import { controlVars } from "../primitives/control/Control.css";
import { insideLine } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style } = layered("components");

export const inputWrap = style({
  display: "inline-grid",
  gridTemplateColumns: "minmax(0, 1fr)",
  gridTemplateRows: "minmax(0, 1fr)",
  position: "relative",
  width: "100%",
  minWidth: 0,
  verticalAlign: "middle",
  cursor: "pointer",
});

export const inputTrigger = style({
  display: "flex",
  alignItems: "center",
  minWidth: 0,
  width: "100%",
  height: "100%",
  paddingInline: insideLine(controlVars.inputInset),
  paddingInlineEnd: insideLine(controlVars.valueEnd),
  outline: "none",
  textAlign: "start",
  cursor: "inherit",
});

// It stands at the frame's lower edge, where a browser that points at a missing value points.
export const inputNative = style({
  position: "absolute",
  insetInlineStart: 0,
  bottom: 0,
  width: 0,
  height: 0,
  margin: 0,
  padding: 0,
  border: "none",
  overflow: "hidden",
  pointerEvents: "none",
  appearance: "none",
});

export const inputArrow = style({
  position: "absolute",
  top: "50%",
  insetInlineEnd: insideLine(controlVars.inputInset),
  transform: "translateY(-50%)",
  pointerEvents: "none",
});
