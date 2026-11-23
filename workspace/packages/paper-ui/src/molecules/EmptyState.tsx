import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

import { joinClass } from "../internal/joinClass";
import { Stack } from "../primitives/layout/Stack";
import { Text } from "../primitives/Text";
import type { EmptyStateSize } from "../tokens";
import { emptyStateIcon, emptyStateRoot } from "./EmptyState.css";

export type EmptyStateTitleElement = "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "div";

export type EmptyStateProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "title"> & {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  size?: EmptyStateSize;
  titleAs?: EmptyStateTitleElement;
  className?: string;
  "data-testid"?: string;
};

export const EmptyState = forwardRef<HTMLDivElement, EmptyStateProps>(function EmptyState(
  { title, description, icon, action, size = "md", titleAs = "p", className, ...rest },
  ref,
) {
  const small = size === "sm";
  return (
    <Stack
      ref={ref}
      align="center"
      gap={small ? "xs" : "sm"}
      {...(small ? { padding: "md" as const } : { paddingY: "xl" as const })}
      className={joinClass(emptyStateRoot, className)}
      {...rest}
    >
      {icon == null || icon === false ? null : <Text as="span" variant={small ? "caption" : "subheading"} ink="secondary" className={emptyStateIcon[size]} aria-hidden="true">{icon}</Text>}
      {small ? (
        <Text as={titleAs} variant="caption" strong ink="secondary">{title}</Text>
      ) : (
        <Text as={titleAs} variant="subheading">{title}</Text>
      )}
      {description == null || description === "" ? null : <Text as="div" variant={small ? "caption" : "body"} ink="secondary">{description}</Text>}
      {action == null ? null : <div>{action}</div>}
    </Stack>
  );
});
