import { createContext, forwardRef, useContext, useId, useRef, type HTMLAttributes, type ReactNode } from "react";

import { Badge } from "../atoms/Badge";
import { segmentItem, segmentOutline, segmentOutlineItem, segmentRoot, segmentSettled, segmentThumb, segmentUnderline, segmentUnderlineThumb } from "../atoms/SegmentControl.css";
import { paperError } from "../internal/errors";
import { joinClass } from "../internal/joinClass";
import { useSlidingThumb } from "../internal/measure";
import { useMergedRef } from "../internal/refs";
import { useControllableState } from "../internal/useControllableState";
import { controlClass, type ControlForm } from "../primitives/control/Control";
import { useControlShape } from "../primitives/control/shape";
import { segmentPaint } from "../primitives/paint/recipes.css";
import { Pressable } from "../primitives/press/Pressable";
import { SelectableGroup } from "../primitives/select/SelectableGroup";
import { stateSelector } from "../tokens";
import { tabsCount, tabsIcon, tabsPanel, tabsRow } from "./Tabs.css";

export type TabsVariant = "underline" | "pill";
export type TabsActivation = "automatic" | "manual";

export type TabsProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "onChange" | "defaultValue"> & Pick<ControlForm, "size"> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  variant?: TabsVariant;
  activation?: TabsActivation;
  className?: string;
  "data-testid"?: string;
};

export type TabsListProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "dir" | "onChange" | "aria-label" | "aria-labelledby"> & ({ "aria-label": string; "aria-labelledby"?: string } | { "aria-labelledby": string; "aria-label"?: string }) & {
  dir?: "ltr" | "rtl";
  className?: string;
};

export type TabsTabProps = Omit<HTMLAttributes<HTMLButtonElement>, "className" | "children"> & {
  value: string;
  disabled?: boolean;
  icon?: ReactNode;
  count?: ReactNode;
  children?: ReactNode;
  className?: string;
};

export type TabsPanelProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  value: string;
  className?: string;
};

type TabsContext = {
  base: string;
  variant: TabsVariant;
  size: ControlForm["size"];
  activation: TabsActivation;
  selected: string | null;
  select: (value: string) => void;
};

const Context = createContext<TabsContext | null>(null);
const useTabs = (part: string) => {
  const context = useContext(Context);
  if (!context) throw paperError(`${part} must be used inside <Tabs>.`);
  return context;
};

const SELECTED = stateSelector("selected");
const slug = (value: string) => encodeURIComponent(value);
const tabId = (base: string, value: string) => `${base}-tab-${slug(value)}`;
const panelId = (base: string, value: string) => `${base}-panel-${slug(value)}`;

const TabsRoot = forwardRef<HTMLDivElement, TabsProps>(function Tabs({ value, defaultValue, onValueChange, variant = "underline", size, activation = "automatic", children, ...rest }, ref) {
  const base = useId();
  const [selected, setSelected] = useControllableState<string | null>({ value, defaultValue: defaultValue ?? null, onChange: (next) => { if (next !== null) onValueChange?.(next); } });
  return (
    <Context.Provider value={{ base, variant, size, activation, selected, select: setSelected }}>
      <div ref={ref} {...rest}>{children}</div>
    </Context.Provider>
  );
});

const TabsList = forwardRef<HTMLDivElement, TabsListProps>(function TabsList({ className, children, ...rest }, ref) {
  const { variant, size, activation, selected, select } = useTabs("Tabs.List");
  const shape = useControlShape(undefined, "pill");
  const root = useRef<HTMLDivElement>(null);
  const setRef = useMergedRef(ref, root);
  const thumb = useRef<HTMLSpanElement>(null);
  const settled = useSlidingThumb(root, thumb, SELECTED, `${variant}:${String(selected)}`);
  const underlined = variant === "underline";
  return (
    <SelectableGroup
      ref={setRef}
      role="tablist"
      selectionRequired
      selectedValues={selected === null ? [] : [selected]}
      onSelectedValuesChange={([next]: string[]) => { if (next !== undefined) select(next); }}
      onCurrentValueChange={activation === "automatic" ? select : undefined}
      defaultCurrentValue={selected ?? undefined}
      className={joinClass(
        controlClass({ size, anatomy: "segment", shape }),
        underlined ? joinClass(segmentPaint.underline, segmentUnderline, tabsRow) : joinClass(segmentPaint.outline, segmentOutline),
        segmentRoot,
        settled && underlined && segmentSettled,
        className,
      )}
      {...rest}
    >
      {underlined ? <span ref={thumb} aria-hidden className={joinClass(segmentThumb, segmentUnderlineThumb, segmentPaint.underlineThumb)} /> : null}
      {children}
    </SelectableGroup>
  );
});

const TabsTab = forwardRef<HTMLButtonElement, TabsTabProps>(function TabsTab({ value, icon, count, className, children, ...rest }, ref) {
  const { base, variant } = useTabs("Tabs.Tab");
  const pill = variant === "pill";
  return (
    <Pressable
      as={SelectableGroup.Item}
      ref={ref}
      role="tab"
      value={value}
      className={joinClass(segmentItem, segmentPaint.item, pill && joinClass(segmentOutlineItem, segmentPaint.outlineItem), className)}
      {...rest}
      id={tabId(base, value)}
      aria-controls={panelId(base, value)}
    >
      {icon != null ? <span className={tabsIcon}>{icon}</span> : null}
      {children}
      {count != null ? <Badge size="xs" className={tabsCount}>{count}</Badge> : null}
    </Pressable>
  );
});

const TabsPanel = forwardRef<HTMLDivElement, TabsPanelProps>(function TabsPanel({ value, className, ...rest }, ref) {
  const { base, selected } = useTabs("Tabs.Panel");
  return <div ref={ref} role="tabpanel" tabIndex={0} {...rest} id={panelId(base, value)} aria-labelledby={tabId(base, value)} hidden={selected !== value} className={joinClass(tabsPanel, className)} />;
});

export const Tabs = Object.assign(TabsRoot, { List: TabsList, Tab: TabsTab, Panel: TabsPanel });
