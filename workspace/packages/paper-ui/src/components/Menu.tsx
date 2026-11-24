import { createContext, forwardRef, useContext, useEffect, useId, useRef, type ElementType, type HTMLAttributes, type KeyboardEvent, type MutableRefObject, type ReactNode } from "react";

import { Button } from "../atoms/Button";
import { Divider, type DividerProps } from "../atoms/Divider";
import { paperError } from "../internal/errors";
import { joinClass } from "../internal/joinClass";
import { useMergedRef } from "../internal/refs";
import { registerPart } from "../internal/render-target";
import { composeEventHandlers } from "../primitives/composition";
import { Floating, useFloatingContext, type FloatingTriggerProps } from "../primitives/float/Floating";
import { RovingFocus } from "../primitives/focus/RovingFocus";
import { Icon } from "../primitives/Icon";
import { Surface } from "../primitives/paint/Surface";
import type { PolymorphicComponent } from "../primitives/polymorphic";
import { useSelectable } from "../primitives/select/useSelectable";
import { Text } from "../primitives/Text";
import { controlSize } from "../primitives/control/Control.css";
import { menuHeading, menuHint, menuLabel, menuPad, menuPanel, menuSlot } from "./Menu.css";

export type MenuProps = {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: ReactNode;
};

export type MenuTriggerProps = Omit<FloatingTriggerProps, "id">;

export type MenuContentProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "role" | "children" | "id"> & {
  placement?: "bottom start" | "bottom end" | "top start" | "top end";
  children: ReactNode;
  className?: string;
  "data-testid"?: string;
};

type MenuItemBase = Omit<HTMLAttributes<HTMLButtonElement>, "className" | "children" | "onSelect" | "role"> & {
  icon?: ReactNode;
  hint?: ReactNode;
  disabled?: boolean;
  closeOnSelect?: boolean;
  children?: ReactNode;
  className?: string;
};
export type MenuItemProps = MenuItemBase & { onSelect?: () => void; danger?: boolean };
export type MenuCheckItemProps = MenuItemBase & { checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (checked: boolean) => void; danger?: boolean };
export type MenuHeadingProps = Omit<HTMLAttributes<HTMLDivElement>, "role" | "className"> & { className?: string };
export type MenuDividerProps = Omit<DividerProps, "orientation">;

type Intent = "first" | "last";
type MenuContext = { triggerId: string; intent: MutableRefObject<Intent> };
const Context = createContext<MenuContext | null>(null);
const useMenu = (part: string) => {
  const context = useContext(Context);
  if (!context) throw paperError(`${part} must be used inside <Menu>.`);
  return context;
};

const ITEMS = '[role="menuitem"],[role="menuitemcheckbox"]';
const itemsOf = (panel: HTMLElement) => [...panel.querySelectorAll<HTMLElement>(ITEMS)].filter((item) => !item.matches(":disabled") && item.getAttribute("aria-disabled") !== "true");
const TYPEAHEAD_RESET = 500;
const Roving = RovingFocus as unknown as ElementType;

function MenuRoot({ children, ...options }: MenuProps) {
  const triggerId = useId();
  const intent = useRef<Intent>("first");
  return <Context.Provider value={{ triggerId, intent }}><Floating {...options}>{children}</Floating></Context.Provider>;
}

const TriggerImpl = forwardRef<HTMLElement, Omit<MenuTriggerProps, "as" | "ref"> & { as?: ElementType }>(function MenuTrigger({ onKeyDown, ...props }, ref) {
  const { triggerId, intent } = useMenu("Menu.Trigger");
  const { isOpen, open } = useFloatingContext();
  const Trigger = Floating.Trigger as ElementType;
  const onArrow = (event: KeyboardEvent<HTMLElement>) => {
    if (isOpen || event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    intent.current = event.key === "ArrowUp" ? "last" : "first";
    open();
  };
  return <Trigger {...props} ref={ref} id={triggerId} aria-haspopup="menu" onKeyDown={composeEventHandlers(onKeyDown, onArrow)} />;
});
const Trigger = registerPart(TriggerImpl) as PolymorphicComponent<{ disabled?: boolean }, "button">;

const PanelImpl = forwardRef<HTMLDivElement, HTMLAttributes<HTMLDivElement>>(function MenuPanel({ onKeyDown, ...props }, forwardedRef) {
  const { intent } = useMenu("Menu.Content");
  const { close } = useFloatingContext();
  const panel = useRef<HTMLDivElement>(null);
  const ref = useMergedRef(panel, forwardedRef);
  const typed = useRef({ text: "", timer: 0 });
  useEffect(() => {
    const items = panel.current ? itemsOf(panel.current) : [];
    const target = intent.current === "last" ? items[items.length - 1] : undefined;
    intent.current = "first";
    target?.focus({ preventScroll: true });
    const memory = typed.current;
    return () => window.clearTimeout(memory.timer);
  }, [intent]);
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    // React Aria's focus restore hears Tab first in most engines; macOS WebKit's Option+Tab only reaches here.
    if (event.key === "Tab") {
      close();
      return;
    }
    if (event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented) return;
    const memory = typed.current;
    if (event.key.length !== 1 || (event.key === " " && memory.text === "") || !panel.current) return;
    event.preventDefault();
    window.clearTimeout(memory.timer);
    memory.text += event.key.toLowerCase();
    memory.timer = window.setTimeout(() => { memory.text = ""; }, TYPEAHEAD_RESET);
    const items = itemsOf(panel.current);
    const at = items.indexOf(event.target as HTMLElement);
    const repeated = [...memory.text].every((letter) => letter === memory.text[0]);
    const from = repeated ? at + 1 : Math.max(at, 0);
    const query = repeated ? memory.text[0]! : memory.text;
    const found = [...items.slice(from), ...items.slice(0, from)].find((item) => item.textContent?.trim().toLowerCase().startsWith(query));
    found?.focus();
  };
  return <Roving as={Surface} ref={ref} orientation="vertical" fill="raised" border radius="md" padding="xs" minWidth="md" {...props}
    className={joinClass(menuPanel, props.className)} onKeyDown={(event: KeyboardEvent<HTMLDivElement>) => { onKeyDown?.(event); onKey(event); }} />;
});

const ContentImpl = forwardRef<HTMLDivElement, MenuContentProps>(function MenuContent({ placement = "bottom start", ...props }, ref) {
  const { triggerId } = useMenu("Menu.Content");
  const named = props["aria-label"] !== undefined || props["aria-labelledby"] !== undefined;
  return <Floating.Content as={PanelImpl} ref={ref} role="menu" closeOnBlur placement={placement} offset="xs" aria-labelledby={named ? undefined : triggerId} {...props} />;
});

type ItemOwn = { role: "menuitem" | "menuitemcheckbox"; lead?: ReactNode };
const Row = forwardRef<HTMLElement, MenuItemBase & ItemOwn & { danger?: boolean; select: () => void }>(function MenuRow({ role, lead, icon, hint, danger, disabled, closeOnSelect = true, select, onClick, children, className, ...rest }, ref) {
  const { close } = useFloatingContext();
  const Item = Button as unknown as ElementType;
  const value = useId();
  return (
    <Item ref={ref} as={RovingFocus.Item} value={value} role={role} variant="ghost" accent={danger ? "error" : undefined} size="sm" shape="rounded" fontSize="body" justify="start" gap="sm" fullWidth
      disabled={disabled} className={className} {...rest}
      onClick={composeEventHandlers(onClick, () => { select(); if (closeOnSelect) close(); })}>
      {lead ?? (icon != null ? <span className={menuSlot}>{icon}</span> : <span aria-hidden className={menuPad} />)}
      <span className={menuLabel}>{children}</span>
      {hint != null ? <Text as="span" variant="caption" ink="secondary" className={menuHint}>{hint}</Text> : null}
    </Item>
  );
});

const ItemImpl = forwardRef<HTMLButtonElement, MenuItemProps>(function MenuItem({ onSelect, ...props }, ref) {
  return <Row ref={ref} role="menuitem" select={() => onSelect?.()} {...props} />;
});

const CheckItemImpl = forwardRef<HTMLButtonElement, MenuCheckItemProps>(function MenuCheckItem({ checked, defaultChecked, onCheckedChange, closeOnSelect = false, disabled, ...props }, ref) {
  const { isSelected, toggle, selectProps } = useSelectable({ selected: checked, defaultSelected: defaultChecked, onSelectedChange: onCheckedChange, disabled, role: "menuitemcheckbox" });
  const lead = <span className={menuSlot}>{isSelected ? <Icon><path d="M20 6 9 17l-5-5" /></Icon> : null}</span>;
  return <Row ref={ref} role="menuitemcheckbox" lead={lead} select={toggle} closeOnSelect={closeOnSelect} disabled={disabled} {...selectProps} {...props} />;
});

const HeadingImpl = forwardRef<HTMLDivElement, MenuHeadingProps>(function MenuHeading({ className, ...props }, ref) {
  return <Text as="div" ref={ref} role="presentation" variant="caption" ink="secondary" className={joinClass(controlSize.sm, menuHeading, className)} {...props} />;
});

const DividerImpl = forwardRef<HTMLHRElement, MenuDividerProps>(function MenuDivider(props, ref) {
  return <Divider ref={ref} {...props} />;
});

export const Menu = Object.assign(MenuRoot, { Trigger, Content: ContentImpl, Item: ItemImpl, CheckItem: CheckItemImpl, Heading: HeadingImpl, Divider: DividerImpl });
