import { createContext, forwardRef, useCallback, useContext, useEffect, useRef, type ElementType, type FocusEvent, type HTMLAttributes, type PointerEvent, type ReactNode, type RefObject } from "react";

import { paperError } from "../internal/errors";
import { joinClass } from "../internal/joinClass";
import { useMergedRef } from "../internal/refs";
import { registerPart } from "../internal/render-target";
import { composeEventHandlers } from "../primitives/composition";
import { Floating, useFloatingContentId, useFloatingContext } from "../primitives/float/Floating";
import { Surface } from "../primitives/paint/Surface";
import type { PolymorphicComponent } from "../primitives/polymorphic";
import { Text } from "../primitives/Text";
import type { Placement } from "../primitives/types";
import { MOTION } from "../tokens";
import { tooltipPanel, tooltipWrapper } from "./Tooltip.css";

export type TooltipProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  openDelay?: number;
  closeDelay?: number;
  placement?: Placement;
  disabled?: boolean;
  children?: ReactNode;
};

export type TooltipTriggerProps = Omit<HTMLAttributes<HTMLElement>, "children"> & { children?: ReactNode };

export type TooltipContentProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "role" | "children" | "id"> & {
  children: ReactNode;
  className?: string;
  "data-testid"?: string;
};

// A tooltip opens after the pointer rests and closes a beat after it leaves, on the nearest Motion durations; read at render, since a top-level read keeps the module in every bundle.
const delayOf = (duration: string) => Number.parseFloat(duration);
const INTERACTIVE = 'a[href],button,input,select,textarea,summary,[tabindex]:not([tabindex="-1"]),[contenteditable]:not([contenteditable="false"])';

type TooltipContext = {
  disabled: boolean;
  placement: Placement;
  anchor: RefObject<HTMLElement | null>;
  show: (immediately?: boolean) => void;
  hide: () => void;
  keep: () => void;
};
const Context = createContext<TooltipContext | null>(null);
const useTooltip = (part: string) => {
  const context = useContext(Context);
  if (!context) throw paperError(`${part} must be used inside <Tooltip>.`);
  return context;
};

type BehaviorProps = Required<Pick<TooltipProps, "openDelay" | "closeDelay" | "placement" | "disabled">> & { children?: ReactNode };
function Behavior({ openDelay, closeDelay, placement, disabled, children }: BehaviorProps) {
  const { isOpen, setOpen } = useFloatingContext();
  const anchor = useRef<HTMLElement>(null);
  const timer = useRef(0);
  const clear = useCallback(() => window.clearTimeout(timer.current), []);
  const after = useCallback((open: boolean, delay: number) => {
    clear();
    if (delay <= 0) setOpen(open);
    else timer.current = window.setTimeout(() => setOpen(open), delay);
  }, [clear, setOpen]);
  useEffect(() => clear, [clear]);
  useEffect(() => {
    if (disabled) {
      clear();
      setOpen(false);
    }
  }, [disabled, clear, setOpen]);
  useEffect(() => {
    if (!isOpen) return;
    // Heard before the page's own keys, so an Escape that closes a tooltip does not also close the dialog or menu around it.
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing) return;
      event.stopPropagation();
      clear();
      setOpen(false);
    };
    document.addEventListener("keydown", onKey, true);
    return () => document.removeEventListener("keydown", onKey, true);
  }, [isOpen, clear, setOpen]);
  const context: TooltipContext = {
    disabled,
    placement,
    anchor,
    show: (immediately = false) => !disabled && after(true, immediately ? 0 : openDelay),
    hide: () => after(false, closeDelay),
    keep: clear,
  };
  return <Context.Provider value={context}>{children}</Context.Provider>;
}

function TooltipRoot({ openDelay = delayOf(MOTION.enter.duration), closeDelay = delayOf(MOTION.exit.duration), placement = "top", disabled = false, children, ...state }: TooltipProps) {
  return (
    <Floating {...state}>
      <Behavior openDelay={openDelay} closeDelay={closeDelay} placement={placement} disabled={disabled}>{children}</Behavior>
    </Floating>
  );
}

const keyboardFocus = (event: FocusEvent<HTMLElement>) => {
  try {
    return event.target.matches(":focus-visible");
  } catch {
    return false;
  }
};

const TriggerImpl = forwardRef<HTMLElement, TooltipTriggerProps & { as?: ElementType }>(function TooltipTrigger({ as, onPointerEnter, onPointerLeave, onFocus, onBlur, className, ...props }, forwardedRef) {
  const { anchor, show, hide, disabled } = useTooltip("Tooltip.Trigger");
  const { isOpen } = useFloatingContext();
  const contentId = useFloatingContentId();
  const ref = useMergedRef(anchor, forwardedRef);
  const Tag = as ?? "button";
  const type = as === undefined ? (props as { type?: "button" | "submit" | "reset" }).type ?? "button" : undefined;
  const hover = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "touch") show();
  };
  const describedBy = isOpen && !disabled ? joinClass(props["aria-describedby"], contentId) : props["aria-describedby"];
  return <Tag {...props} type={type} aria-describedby={describedBy || undefined} ref={ref} className={joinClass(Tag === "span" && tooltipWrapper, className)}
    onPointerEnter={composeEventHandlers(onPointerEnter, hover)} onPointerLeave={composeEventHandlers(onPointerLeave, hide)}
    onFocus={composeEventHandlers(onFocus, (event: FocusEvent<HTMLElement>) => { if (keyboardFocus(event)) show(true); })} onBlur={composeEventHandlers(onBlur, hide)} />;
});
const Trigger = registerPart(TriggerImpl) as PolymorphicComponent<{ children?: ReactNode }, "button">;

const PanelImpl = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function TooltipPanel({ children, className, ...props }, forwardedRef) {
  const panel = useRef<HTMLDivElement>(null);
  const ref = useMergedRef(panel, forwardedRef);
  const { keep, hide } = useTooltip("Tooltip.Content");
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" && panel.current?.querySelector(INTERACTIVE)) {
      console.error(paperError("Tooltip.Content must not hold interactive elements: a tooltip is text that names or describes its trigger.").message);
    }
  }, []);
  return (
    <Surface ref={ref} fill="raised" border radius="md" paddingX="sm" paddingY="xs" {...props} className={joinClass(tooltipPanel, className)} onPointerEnter={composeEventHandlers(props.onPointerEnter, keep)} onPointerLeave={composeEventHandlers(props.onPointerLeave, hide)}>
      <Text as="div" variant="caption">{children}</Text>
    </Surface>
  );
});

const ContentImpl = forwardRef<HTMLDivElement, TooltipContentProps>(function TooltipContent(props, ref) {
  const { anchor, placement, disabled } = useTooltip("Tooltip.Content");
  if (disabled) return null;
  return <Floating.Content as={PanelImpl} ref={ref} role="tooltip" anchorRef={anchor} placement={placement} offset="xs" {...props} />;
});

export const Tooltip = Object.assign(TooltipRoot, { Trigger, Content: ContentImpl });
