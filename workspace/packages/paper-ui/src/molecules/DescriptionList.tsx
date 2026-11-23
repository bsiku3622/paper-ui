import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

import { joinClass } from "../internal/joinClass";
import { Text } from "../primitives/Text";
import type { DescriptionLayout, Dimension } from "../tokens";
import {
  descriptionCellMin, descriptionDivided, descriptionGrid, descriptionItem, descriptionLabelWidth, descriptionList, descriptionRows, descriptionTerm, descriptionValue,
} from "./DescriptionList.css";

export type DescriptionListProps = Omit<HTMLAttributes<HTMLDListElement>, "className" | "children"> & {
  layout?: DescriptionLayout;
  dividers?: boolean;
  labelWidth?: Dimension;
  min?: Dimension;
  className?: string;
  "data-testid"?: string;
  children: ReactNode;
};

export type DescriptionListItemProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "children"> & {
  label: ReactNode;
  mono?: boolean;
  numeric?: boolean;
  truncate?: boolean;
  className?: string;
  "data-testid"?: string;
  children: ReactNode;
};

const DescriptionListRoot = forwardRef<HTMLDListElement, DescriptionListProps>(function DescriptionList(
  { layout = "rows", dividers = true, labelWidth = "sm", min = "md", className, children, ...rest },
  ref,
) {
  const rows = layout === "rows";
  return (
    <dl
      ref={ref}
      className={joinClass(descriptionList, rows ? descriptionRows : descriptionGrid, rows && dividers && descriptionDivided, rows ? descriptionLabelWidth[labelWidth] : descriptionCellMin[min], className)}
      {...rest}
    >
      {children}
    </dl>
  );
});

const DescriptionListItem = forwardRef<HTMLDivElement, DescriptionListItemProps>(function DescriptionListItem(
  { label, mono, numeric, truncate, className, children, ...rest },
  ref,
) {
  return (
    <div ref={ref} className={joinClass(descriptionItem, className)} {...rest}>
      <Text as="dt" ink="secondary" className={descriptionTerm}>{label}</Text>
      <Text as="dd" family={mono ? "mono" : undefined} numeric={numeric} truncate={truncate} title={truncate && typeof children === "string" ? children : undefined} className={descriptionValue}>{children}</Text>
    </div>
  );
});

export const DescriptionList = Object.assign(DescriptionListRoot, { Item: DescriptionListItem });
