import { tokens } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style } = layered("components");

export { inputWrap as datePickerWrap, inputTrigger as datePickerTrigger, inputNative as datePickerNative, inputArrow as datePickerIcon } from "../atoms/input-parts.css";

export const datePickerValue = style({
  minWidth: 0,
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
});

export const datePickerPanel = style({
  padding: tokens.shape.inset.md,
  outline: "none",
});
