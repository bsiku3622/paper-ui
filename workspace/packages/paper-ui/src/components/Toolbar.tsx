import { createContext, forwardRef, useContext, useId, type ElementType, type HTMLAttributes, type ReactElement, type ReactNode } from "react";

import { Button, type ButtonProps } from "../atoms/Button";
import { Divider, type DividerProps } from "../atoms/Divider";
import { IconButton } from "../atoms/IconButton";
import type { IconProps } from "../primitives/Icon";
import { RovingFocus } from "../primitives/focus/RovingFocus";
import { Inline } from "../primitives/layout/Inline";
import { Stack } from "../primitives/layout/Stack";
import type { ControlSize, Orientation, SelectableVariant, Variant } from "../tokens";

export type ToolbarProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "role" | "aria-orientation" | "dir"> & {
  "aria-label": string;
  orientation?: Orientation;
  size?: ControlSize;
  dir?: "ltr" | "rtl";
  children?: ReactNode;
  className?: string;
  "data-testid"?: string;
};

export type ToolbarGroupProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "role"> & {
  children?: ReactNode;
  className?: string;
};

export type ToolbarDividerProps = Omit<DividerProps, "orientation">;

type ToolbarButtonBase = Omit<ButtonProps<"button">, "variant" | "selected" | "children" | "as" | "badge" | "loading" | "loadingLabel" | "fullWidth">;
type ToolbarSelection = { variant?: Variant; selected?: undefined } | { variant?: SelectableVariant; selected: boolean };
type ToolbarButtonContent = { icon?: ReactNode; children: ReactNode } | { icon: ReactElement<IconProps>; children?: undefined; "aria-label": string };

export type ToolbarButtonProps = ToolbarButtonBase & ToolbarSelection & ToolbarButtonContent;

type ToolbarContext = { size: ControlSize; orientation: Orientation };
const ToolbarContext = createContext<ToolbarContext>({ size: "sm", orientation: "horizontal" });

const Row = Inline as unknown as ElementType;
const Column = Stack as unknown as ElementType;
const Roving = RovingFocus as unknown as ElementType;
const LabelButton = Button as unknown as ElementType;
const PictureButton = IconButton as unknown as ElementType;

const ToolbarRoot = forwardRef<HTMLDivElement, ToolbarProps>(function Toolbar({ orientation = "horizontal", size = "sm", children, ...rest }, ref) {
  const vertical = orientation === "vertical";
  return (
    <ToolbarContext.Provider value={{ size, orientation }}>
      <Roving
        as={vertical ? Column : Row}
        ref={ref}
        role="toolbar"
        aria-orientation={orientation}
        orientation={orientation}
        {...(vertical ? { gap: "sm", align: "start" } : { gap: "sm", align: "center", wrap: true })}
        {...rest}
      >
        {children}
      </Roving>
    </ToolbarContext.Provider>
  );
});

const ToolbarGroup = forwardRef<HTMLDivElement, ToolbarGroupProps>(function ToolbarGroup(props, ref) {
  const { orientation } = useContext(ToolbarContext);
  const Layout = orientation === "vertical" ? Column : Row;
  return <Layout ref={ref} role="group" gap="xs" {...(orientation === "vertical" ? { align: "start" } : { align: "center" })} {...props} />;
});

const ToolbarDivider = forwardRef<HTMLHRElement, ToolbarDividerProps>(function ToolbarDivider(props, ref) {
  const { orientation } = useContext(ToolbarContext);
  return <Divider ref={ref} orientation={orientation === "vertical" ? "horizontal" : "vertical"} {...props} />;
});

const ToolbarButton = forwardRef<HTMLElement, ToolbarButtonProps>(function ToolbarButton(props, ref) {
  const { icon, children, variant = "ghost", shape = "rounded", size, ...rest } = props as ToolbarButtonProps & { shape?: "rounded" };
  const { size: toolbarSize } = useContext(ToolbarContext);
  const value = useId();
  const common = { ref, as: RovingFocus.Item, value, variant, shape, size: size ?? toolbarSize, ...rest };
  if (children == null) return <PictureButton {...common}>{icon}</PictureButton>;
  return <LabelButton {...common} gap="sm">{icon}{children}</LabelButton>;
});

export const Toolbar = Object.assign(ToolbarRoot, { Group: ToolbarGroup, Button: ToolbarButton, Divider: ToolbarDivider });
