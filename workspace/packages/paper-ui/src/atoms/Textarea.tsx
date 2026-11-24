import { forwardRef, useRef, type TextareaHTMLAttributes } from "react";

import { joinClass } from "../internal/joinClass";
import { useMergedRef } from "../internal/refs";
import { useAutosize } from "../internal/useAutosize";
import { useFormReset } from "../internal/useFormReset";
import { composeEventHandlers } from "../primitives/composition";
import { useControlShape } from "../primitives/control/shape";
import { fieldPlaceholderPaint } from "../primitives/paint/recipes.css";
import type { ControlShape } from "../tokens";
import { inputFrameClass, useInputControl, type InputFrameProps } from "./input-control";
import { textareaAutosize, textareaRoot } from "./Textarea.css";

// There is no shape="pill": it is half the height, which on a multi-line box gives a stadium
// and pushes the first and last lines under the curve.
export type TextareaProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className"> & InputFrameProps & {
  shape?: Exclude<ControlShape, "pill">;
  className?: string;
  autosize?: boolean;
};

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  { status, size, fill, variant, shadow, fontSize, shape, rows = 4, autosize = false, className, onInput, ...rest },
  ref,
) {
  const { inputProps, frameProps } = useInputControl(rest, { status, textInput: true });
  const resolved = useControlShape(shape, "rounded");
  const inner = useRef<HTMLTextAreaElement>(null);
  const setRef = useMergedRef(ref, inner);
  const fit = useAutosize(inner, autosize, rest.value, rows);
  useFormReset(inner, fit, autosize);
  return (
    <textarea
      ref={setRef}
      onInput={composeEventHandlers(onInput, autosize ? fit : undefined)}
      rows={rows}
      className={joinClass(inputFrameClass({ size, anatomy: "area", shape: resolved === "pill" ? "rounded" : resolved, fontSize, fill, variant, shadow }), fieldPlaceholderPaint, textareaRoot, autosize && textareaAutosize, className)}
      {...frameProps}
      {...inputProps}
    />
  );
});
