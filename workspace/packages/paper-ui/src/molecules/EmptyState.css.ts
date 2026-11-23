import { iconSizeVar } from "../primitives/Icon.css";
import { tokens } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style, styleVariants } = layered("components");

export const emptyStateRoot = style({ textAlign: "center" });

export const emptyStateIcon = styleVariants({
  md: { display: "inline-flex", vars: { [iconSizeVar]: tokens.shape.icon.size.subheading } },
  sm: { display: "inline-flex", vars: { [iconSizeVar]: tokens.shape.icon.size.caption } },
});
