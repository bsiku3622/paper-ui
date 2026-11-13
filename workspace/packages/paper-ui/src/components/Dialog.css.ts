import { tokens, type DialogSize } from "../tokens";
import { layered } from "../tokens/layers.css";

const { style, styleVariants } = layered("components");

const SIZE_WIDTH = { sm: tokens.shape.measure.xs, md: tokens.shape.measure.xl, lg: tokens.layout.container.content } as const satisfies Record<DialogSize, string>;

// An auto track would grow to the dialog's own width and never shrink to the window.
export const dialogUnderlay = style({ gridTemplateColumns: "minmax(0, 1fr)", gridTemplateRows: "minmax(0, 1fr)" });

export const dialogSize = styleVariants(SIZE_WIDTH, (width) => ({ inlineSize: width, maxInlineSize: "100%" }));

export const dialogTitleRow = style({ minInlineSize: 0, flex: "1 1 auto" });

export const dialogActionsStack = style({ alignItems: "stretch" });
