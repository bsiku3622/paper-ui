import { forwardRef, useId, type ElementType, type HTMLAttributes, type ReactNode } from "react";

import { IconButton } from "../atoms/IconButton";
import { paperError } from "../internal/errors";
import { hasTitle } from "../internal/hasTitle";
import { joinClass } from "../internal/joinClass";
import { useControllableState } from "../internal/useControllableState";
import { Icon } from "../primitives/Icon";
import { Inline } from "../primitives/layout/Inline";
import { Surface } from "../primitives/paint/Surface";
import { panelIconPaint } from "../primitives/paint/recipes.css";
import { Text } from "../primitives/Text";
import type { LineSide } from "../tokens";
import { panelActions, panelBody, panelBodyFlush, panelChevron, panelEdge, panelHead, panelHeadLine, panelIcon, panelRoot, panelTitle } from "./Panel.css";

export type PanelTitleElement = "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "div";

type PanelBase = Omit<HTMLAttributes<HTMLElement>, "className" | "children" | "title"> & {
  icon?: ReactNode;
  actions?: ReactNode;
  titleAs?: PanelTitleElement;
  flush?: boolean;
  shadow?: boolean;
  border?: boolean | LineSide;
  children?: ReactNode;
  className?: string;
  "data-testid"?: string;
};

export type PanelProps =
  | (PanelBase & { title?: ReactNode; collapsible?: false; open?: never; defaultOpen?: never; onOpenChange?: never })
  | (PanelBase & { title: ReactNode; collapsible: true; open?: boolean; defaultOpen?: boolean; onOpenChange?: (open: boolean) => void });

const ToggleButton = IconButton as unknown as ElementType;

export const Panel = forwardRef<HTMLElement, PanelProps>(function Panel(props, ref) {
  const { title, icon, actions, titleAs = "h2", collapsible = false, open, defaultOpen = true, onOpenChange, flush = false, shadow, border, children, className, ...rest } = props;
  const titleId = useId();
  const bodyId = useId();
  const [expanded, setExpanded] = useControllableState<boolean>({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const named = hasTitle(title);
  const foldable = collapsible && named;
  if (collapsible && !named && process.env.NODE_ENV !== "production") {
    console.error(paperError("A collapsible Panel needs a title: the title names the button that folds it.").message);
  }
  const shows = !foldable || expanded;
  const hasHead = named || actions != null;
  return (
    <Surface
      as="section"
      ref={ref}
      fill="raised"
      radius="md"
      shadow={shadow}
      border={border}
      aria-labelledby={named ? titleId : undefined}
      className={joinClass(panelRoot, !border && panelEdge, className)}
      {...rest}
    >
      {hasHead ? (
        <div className={joinClass(panelHead, shows && panelHeadLine)}>
          {named ? (
            <div className={panelTitle}>
              {icon != null ? <span className={joinClass(panelIcon, panelIconPaint)}>{icon}</span> : null}
              <Text id={titleId} as={titleAs} variant="subheading" truncate>{title}</Text>
            </div>
          ) : null}
          {actions != null || foldable ? (
            <Inline gap="xs" align="center" justify="end" wrap className={panelActions}>
              {actions}
              {foldable ? (
                <ToggleButton size="xs" shape="rounded" variant="ghost" aria-labelledby={titleId} aria-expanded={expanded} aria-controls={bodyId} onClick={() => setExpanded(!expanded)}>
                  <Icon className={panelChevron}><path d="m6 9 6 6 6-6" /></Icon>
                </ToggleButton>
              ) : null}
            </Inline>
          ) : null}
        </div>
      ) : null}
      <div id={bodyId} hidden={!shows} className={flush ? panelBodyFlush : panelBody}>{children}</div>
    </Surface>
  );
});
