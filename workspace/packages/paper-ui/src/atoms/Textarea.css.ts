import { layered } from "../tokens/layers.css";

const { style } = layered("components");

export const textareaRoot = style({
  width: "100%",
  resize: "vertical",
});

export const textareaAutosize = style({
  resize: "none",
});
