import { createContext, forwardRef, useCallback, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, type ElementType, type HTMLAttributes, type MouseEvent, type ReactElement, type ReactNode } from "react";

import { Divider } from "../atoms/Divider";
import { paperError } from "../internal/errors";
import { Button } from "../atoms/Button";
import { IconButton } from "../atoms/IconButton";
import { useScopeFocus } from "../internal/aria/focus";
import { hideOutside, useAriaEnter, useAriaExit, usePageScrollLock } from "../internal/aria/overlay";
import { hasTitle } from "../internal/hasTitle";
import { joinClass } from "../internal/joinClass";
import { useMergedRef } from "../internal/refs";
import { useControllableState } from "../internal/useControllableState";
import { useMediaQuery } from "../internal/useMediaQuery";
import { FocusScope } from "../primitives/a11y/focus";
import { ElevationContext } from "../primitives/float/nestElevation";
import type { ControlForm } from "../primitives/control/Control";
import { controlSize } from "../primitives/control/Control.css";
import { scrimPaint, sidebarPaint } from "../primitives/paint/recipes.css";
import type { PolymorphicProps } from "../primitives/polymorphic";
import { usePressable } from "../primitives/press/usePressable";
import { presence } from "../styles/motion.css";
import { Icon } from "../primitives/Icon";
import { Text } from "../primitives/Text";
import { VALUE_ATTRIBUTE, tokens, type Accent, type Breakpoint, type ControlSize, type Dimension, type Variant } from "../tokens";
import { sidebarBadge, sidebarDivider, sidebarDrawer, sidebarClosed, sidebarFooter, sidebarGroup, sidebarGroupChevron, sidebarGroupHead, sidebarGroupTitle, sidebarItem, sidebarOffsetProperty, sidebarRail, sidebarScrim, sidebarWidth } from "./Sidebar.css";

export type SidebarProps = Omit<HTMLAttributes<HTMLElement>, "className" | "children" | "aria-label"> & {
  label: string;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  collapseBelow?: Breakpoint | "never" | "always";
  offset?: string;
  width?: Dimension;
  size?: ControlSize;
  children?: ReactNode;
  className?: string;
};

type SidebarItemOwn = Pick<ControlForm, "shape"> & {
  current?: boolean;
  icon?: ReactNode;
  badge?: ReactNode;
  accent?: Accent;
  variant?: Variant;
  disabled?: boolean;
  children?: ReactNode;
  className?: string;
};

export type SidebarItemProps<As extends ElementType = "button"> = PolymorphicProps<SidebarItemOwn, As>;

type SidebarGroupBase = Omit<HTMLAttributes<HTMLDivElement>, "className" | "children" | "title"> & {
  children?: ReactNode;
  className?: string;
};

export type SidebarGroupProps =
  | (SidebarGroupBase & { title?: ReactNode; collapsible?: false; open?: never; defaultOpen?: never; onOpenChange?: never })
  | (SidebarGroupBase & { title: ReactNode; collapsible: true; open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void });

export type SidebarDividerProps = Omit<HTMLAttributes<HTMLHRElement>, "className" | "children"> & { className?: string };

export type SidebarFooterProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "children"> & {
  children?: ReactNode;
  className?: string;
};

const SidebarContext = createContext<{ dismiss: () => void; size: ControlSize }>({ dismiss: () => {}, size: "sm" });

const DRAWER_ELEVATION = { tier: "modal", rank: 0 } as const;

const useIsomorphicLayoutEffect = typeof document === "undefined" ? useEffect : useLayoutEffect;

function DrawerFocus({ active, isOpen, behind }: { active: boolean; isOpen: boolean; behind: () => Element[] }) {
  const open = useRef(isOpen);
  open.current = isOpen;
  const scope = useScopeFocus();
  const focusFirst = useRef(scope?.focusFirst);
  focusFirst.current = scope?.focusFirst;
  const shield = useRef(behind);
  shield.current = behind;
  // Declared before the focus effect so the page is live again when focus goes back to its opener.
  useEffect(() => {
    if (!active) return;
    return hideOutside(shield.current());
  }, [active]);
  useEffect(() => {
    if (!active) return;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    focusFirst.current?.({ tabbable: true });
    return () => { if (!open.current && opener?.isConnected) opener.focus(); };
  }, [active]);
  return null;
}

const Scrim = forwardRef<HTMLDivElement, { open: boolean; offset?: string; onDismiss: () => void }>(function Scrim({ open, offset, onDismiss }, forwardedRef) {
  const own = useRef<HTMLDivElement>(null);
  const ref = useMergedRef(own, forwardedRef);
  const { pressProps } = usePressable({ onPress: onDismiss, preventFocusOnPress: true });
  const isExiting = useAriaExit(own, open);
  const isEntering = useAriaEnter(own, open);
  if (!open && !isExiting) return null;
  return (
    <div
      {...pressProps}
      ref={ref}
      aria-hidden
      {...{ [VALUE_ATTRIBUTE.presence]: isExiting ? "exiting" : isEntering ? "entering" : undefined }}
      className={joinClass(sidebarScrim, scrimPaint, presence.scrim)}
      style={offset === undefined ? undefined : { [sidebarOffsetProperty]: offset }}
    />
  );
});

const SidebarRoot = forwardRef<HTMLElement, SidebarProps>(function Sidebar(
  { label, open, defaultOpen = false, onOpenChange, collapseBelow = "md", offset, width = "lg", size = "sm", children, className, style, ...rest },
  forwardedRef,
) {
  const [isOpen, setOpen] = useControllableState<boolean>({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const below = useMediaQuery(collapseBelow === "never" || collapseBelow === "always" ? null : `not all and (min-width: ${tokens.layout.breakpoint[collapseBelow]})`);
  const drawer = collapseBelow === "always" || below;
  const active = drawer && isOpen;
  const nav = useRef<HTMLElement>(null);
  const ref = useMergedRef(forwardedRef, nav);
  const scrim = useRef<HTMLDivElement>(null);
  const behind = useCallback(() => [nav.current, scrim.current].filter((element): element is HTMLElement => element !== null), []);
  usePageScrollLock(active);

  useIsomorphicLayoutEffect(() => {
    const element = nav.current;
    if (element === null) return;
    if (drawer && !isOpen) element.setAttribute("inert", "");
    else element.removeAttribute("inert");
  }, [drawer, isOpen]);

  const dismiss = useCallback(() => { if (drawer) setOpen(false); }, [drawer, setOpen]);
  const context = useMemo(() => ({ dismiss, size }), [dismiss, size]);
  useEffect(() => {
    if (!active) return;
    const close = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      const target = event.target;
      const onPage = target === document.body || target === document.documentElement;
      if (target instanceof Node && !onPage && !nav.current?.contains(target)) return;
      setOpen(false);
    };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [active, setOpen]);

  return (
    <>
      <FocusScope contain={active}>
        <nav
          ref={ref}
          aria-label={label}
          className={joinClass(sidebarRail, sidebarWidth[width], sidebarPaint, collapseBelow !== "never" && sidebarDrawer[collapseBelow], collapseBelow !== "never" && !isOpen && sidebarClosed[collapseBelow], className)}
          style={offset === undefined ? style : { [sidebarOffsetProperty]: offset, ...style }}
          {...rest}
        >
          <DrawerFocus active={active} isOpen={isOpen} behind={behind} />
          <ElevationContext.Provider value={drawer ? DRAWER_ELEVATION : undefined}>
            <SidebarContext.Provider value={context}>{children}</SidebarContext.Provider>
          </ElevationContext.Provider>
        </nav>
      </FocusScope>
      <Scrim ref={scrim} open={active} offset={offset} onDismiss={dismiss} />
    </>
  );
});

const ItemButton = Button as unknown as ElementType;
const GroupToggle = IconButton as unknown as ElementType;

const SidebarItemImpl = forwardRef<HTMLElement, Omit<SidebarItemProps, "as" | "ref"> & { as?: ElementType }>(function SidebarItem(
  { current = false, icon, badge, variant, shape = "rounded", children, className, onClick, ...rest },
  ref,
) {
  const { dismiss, size } = useContext(SidebarContext);
  return (
    <ItemButton
      ref={ref}
      size={size}
      shape={shape}
      strong={current}
      fullWidth
      justify="start"
      gap="sm"
      variant={variant ?? "ghost"}
      aria-current={current ? "page" : undefined}
      className={joinClass(sidebarItem, className)}
      onClick={(event: MouseEvent<HTMLElement>) => {
        (onClick as ((event: MouseEvent<HTMLElement>) => void) | undefined)?.(event);
        if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
        dismiss();
      }}
      {...rest}
    >
      {icon}
      <Text as="span" ink="inherit" strong={current} truncate>{children}</Text>
      {badge != null ? <span className={sidebarBadge}>{badge}</span> : null}
    </ItemButton>
  );
});

const SidebarItem = SidebarItemImpl as unknown as {
  <As extends ElementType = "button">(props: SidebarItemProps<As>): ReactElement;
};

const SidebarGroup = forwardRef<HTMLDivElement, SidebarGroupProps>(function SidebarGroup(props, ref) {
  const { title, collapsible = false, open, defaultOpen = true, onOpenChange, children, className, ...rest } = props;
  const { size } = useContext(SidebarContext);
  const titleId = useId();
  const listId = useId();
  const [expanded, setExpanded] = useControllableState<boolean>({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  if (collapsible && !hasTitle(title) && process.env.NODE_ENV !== "production") {
    console.error(paperError("A collapsible Sidebar.Group needs a title: the title names the button that folds it.").message);
  }
  if (!collapsible || !hasTitle(title)) {
    return (
      <div ref={ref} role={hasTitle(title) ? "group" : undefined} aria-labelledby={hasTitle(title) ? titleId : undefined} className={joinClass(sidebarGroup, className)} {...rest}>
        {hasTitle(title) ? <Text id={titleId} as="span" variant="label" ink="tertiary" truncate className={joinClass(controlSize[size], sidebarGroupTitle)}>{title}</Text> : null}
        {children}
      </div>
    );
  }
  return (
    <div ref={ref} role="group" aria-labelledby={titleId} className={joinClass(sidebarGroup, className)} {...rest}>
      <div className={sidebarGroupHead}>
        <Text id={titleId} as="span" variant="label" ink="tertiary" truncate className={joinClass(controlSize[size], sidebarGroupTitle)}>{title}</Text>
        <GroupToggle size="xs" shape="rounded" variant="ghost" aria-labelledby={titleId} aria-expanded={expanded} aria-controls={listId} onClick={() => setExpanded(!expanded)}>
          <Icon className={sidebarGroupChevron}><path d="m6 9 6 6 6-6" /></Icon>
        </GroupToggle>
      </div>
      <div id={listId} hidden={!expanded} className={sidebarGroup}>{children}</div>
    </div>
  );
});

const SidebarDivider = forwardRef<HTMLHRElement, SidebarDividerProps>(function SidebarDivider({ className, ...rest }, ref) {
  return <Divider ref={ref} className={joinClass(sidebarDivider, className)} {...rest} />;
});

const SidebarFooter = forwardRef<HTMLDivElement, SidebarFooterProps>(function SidebarFooter({ children, className, ...rest }, ref) {
  return (
    <div ref={ref} className={joinClass(sidebarFooter, className)} {...rest}>
      <SidebarDivider />
      {children}
    </div>
  );
});

export const Sidebar = Object.assign(SidebarRoot, { Item: SidebarItem, Group: SidebarGroup, Divider: SidebarDivider, Footer: SidebarFooter });
