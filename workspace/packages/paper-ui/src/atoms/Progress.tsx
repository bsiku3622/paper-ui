import { forwardRef, type ProgressHTMLAttributes } from "react";

import { joinClass } from "../internal/joinClass";
import { progressPaint } from "../primitives/paint/recipes.css";
import type { Accent, ProgressSize } from "../tokens";
import { loop } from "../styles/motion.css";
import { progressRoot, progressSize } from "./Progress.css";

export type ProgressProps = Omit<ProgressHTMLAttributes<HTMLProgressElement>, "className" | "children" | "value" | "max" | "aria-label"> & {
  "aria-label": string;
  // Without a value the bar is indeterminate.
  value?: number;
  max?: number;
  accent?: Accent;
  size?: ProgressSize;
  className?: string;
};

export const Progress = forwardRef<HTMLProgressElement, ProgressProps>(function Progress(
  { accent = "primary", size = "md", value, className, ...rest },
  ref,
) {
  return (
    <progress
      ref={ref}
      value={value}
      className={joinClass(progressRoot, progressSize[size], progressPaint[accent], value === undefined && loop.pulse, className)}
      {...rest}
    />
  );
});
