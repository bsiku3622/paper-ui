import { forwardRef, type ElementType, type ReactNode } from "react";

import { paperError } from "../internal/errors";
import { joinClass } from "../internal/joinClass";
import { bareButton } from "../primitives/bare-button.css";
import { mergeProps } from "../primitives/composition";
import { useFocusRing } from "../primitives/a11y/focus";
import type { PolymorphicComponent, PolymorphicProps } from "../primitives/polymorphic";
import { linkPaint } from "../primitives/paint/recipes.css";
import type { LinkUnderline } from "../tokens";
import { linkRoot, linkUnderline } from "./Link.css";

type LinkOwn = {
  underline?: LinkUnderline;
  children?: ReactNode;
  className?: string;
};

export type LinkProps<As extends ElementType = "a"> = PolymorphicProps<LinkOwn, As>;

const toldTags = new Set<string>();

const LinkImpl = forwardRef<HTMLElement, Omit<LinkProps, "as" | "ref"> & { as?: ElementType }>(function Link(
  { as, underline = "always", className, ...rest },
  ref,
) {
  const Tag = as ?? "a";
  const { focusProps } = useFocusRing();
  const isButton = Tag === "button";
  if (process.env.NODE_ENV !== "production" && typeof Tag === "string" && Tag !== "a" && !isButton && !toldTags.has(Tag)) {
    toldTags.add(Tag);
    console.error(paperError(`A Link on <${Tag}> cannot be reached by keyboard. \`as\` takes "a", "button", or a component that renders an anchor.`).message);
  }
  return <Tag ref={ref} className={joinClass(isButton && bareButton, linkPaint, linkRoot, linkUnderline[underline], className)} {...mergeProps(isButton ? { type: "button" } : null, rest, focusProps)} />;
});

export const Link = LinkImpl as PolymorphicComponent<LinkOwn, "a">;
