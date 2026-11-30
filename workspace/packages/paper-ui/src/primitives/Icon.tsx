import { forwardRef, type SVGProps } from "react";

import { paperError } from "../internal/errors";
import { joinClass } from "../internal/joinClass";
import { resolveInk } from "../resolvers";
import { GLYPH_PATHS, type Glyph, type IconSize, type Ink } from "../tokens";
import { iconRoot, iconSize } from "./Icon.css";

export type IconProps = Omit<SVGProps<SVGSVGElement>, "size"> & {
  size?: IconSize;
  ink?: Ink;
  glyph?: Glyph;
  className?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
};

export const Icon = forwardRef<SVGSVGElement, IconProps>(function Icon({ size, ink, glyph, children, className, ...rest }, ref) {
  const labelled = Boolean(rest["aria-label"] || rest["aria-labelledby"]);
  if (glyph !== undefined && children != null && process.env.NODE_ENV !== "production") {
    console.error(paperError("An Icon draws its glyph or its children, not both, so it draws the glyph and leaves the children out.").message);
  }
  return (
  <svg
    ref={ref}
    focusable="false"
    viewBox="0 0 24 24"
    className={joinClass(iconRoot, size && iconSize[size], resolveInk(ink), className)}
    role={labelled ? "img" : undefined}
    aria-hidden={labelled ? undefined : true}
    {...rest}
  >
    {glyph === undefined ? children : <path d={GLYPH_PATHS[glyph]} />}
  </svg>
);
});
