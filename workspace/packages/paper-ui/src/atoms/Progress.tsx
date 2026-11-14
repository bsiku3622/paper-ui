import { forwardRef, type ProgressHTMLAttributes } from "react";

import { joinClass } from "../internal/joinClass";
import { controlClass } from "../primitives/control/Control";
import { progressPaint } from "../primitives/paint/recipes.css";
import type { Accent, ControlSize, ProgressVariant } from "../tokens";
import { loop } from "../styles/motion.css";
import { progressLine, progressRoot } from "./Progress.css";

export type ProgressProps = Omit<ProgressHTMLAttributes<HTMLProgressElement>, "className" | "children" | "value" | "max" | "aria-label"> & {
  "aria-label": string;
  // Without a value the bar is indeterminate.
  value?: number;
  max?: number;
  accent?: Accent;
  size?: ControlSize;
  variant?: ProgressVariant;
  className?: string;
};

export const Progress = forwardRef<HTMLProgressElement, ProgressProps>(function Progress(
  { accent = "primary", size = "md", variant = "track", value, className, ...rest },
  ref,
) {
  return (
    <progress
      ref={ref}
      value={value}
      className={joinClass(variant === "line" ? progressLine : controlClass({ size, anatomy: "slider" }), progressRoot, progressPaint[accent], value === undefined && loop.pulse, className)}
      {...rest}
    />
  );
});
