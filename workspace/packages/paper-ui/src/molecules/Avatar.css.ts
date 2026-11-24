import { layered } from "../tokens/layers.css";

const { style } = layered("components");

export const avatarRoot = style({
  overflow: "hidden",
  userSelect: "none",
  whiteSpace: "nowrap",
});

export const avatarImage = style({
  display: "block",
  inlineSize: "100%",
  blockSize: "100%",
  objectFit: "cover",
});

export const avatarGroup = style({ flexWrap: "wrap" });
