import { forwardRef, type ElementType, type ReactElement, type ReactNode } from "react";

import { registerAtom } from "../internal/render-target";
import { useNameWarning } from "../internal/useNameWarning";
import type { ControlForm } from "../primitives/control/Control";
import type { IconProps } from "../primitives/Icon";
import type { PaintFace } from "../primitives/paint/Paint";
import type { PolymorphicProps } from "../primitives/polymorphic";
import type { Accent } from "../tokens";
import { ButtonBase, type ButtonBaseProps } from "./button-base";
import type { ButtonSelection } from "./Button";

type IconButtonName = { "aria-label": string; "aria-labelledby"?: undefined } | { "aria-labelledby": string; "aria-label"?: undefined };

type IconButtonOwn = Pick<ControlForm, "size" | "shape" | "iconSize"> & IconButtonName & ButtonSelection & PaintFace & {
  accent?: Accent;
  disabled?: boolean;
  badge?: ReactNode;
  children: ReactElement<IconProps>;
  className?: string;
};

export type IconButtonProps<As extends ElementType = "button"> = PolymorphicProps<IconButtonOwn, As>;

const IconButtonImpl = forwardRef<HTMLElement, Record<string, unknown>>(function IconButton(props, ref) {
  useNameWarning("IconButton", props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined);
  return <ButtonBase ref={ref} anatomy="icon" {...(props as Omit<ButtonBaseProps, "anatomy">)} />;
});

export const IconButton = registerAtom(IconButtonImpl) as unknown as {
  <As extends ElementType = "button">(props: IconButtonProps<As>): ReactElement;
};
