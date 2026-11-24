import { stateStyle } from "../../tokens";
import { layered } from "../../tokens/layers.css";

const { style } = layered("components");

export const scrollBox = style([stateStyle.focusVisible, { overflow: "auto", maxInlineSize: "100%" }]);
