import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

import { joinClass } from "../internal/joinClass";
import { Text } from "../primitives/Text";
import type { HeaderLevel } from "../tokens";
import { pageHeaderActions, pageHeaderMain, pageHeaderMeta, pageHeaderRoot, pageHeaderText } from "./PageHeader.css";

export type PageHeaderTitleElement = "h1" | "h2" | "h3" | "h4" | "h5" | "h6" | "p" | "div";

export type PageHeaderProps = Omit<HTMLAttributes<HTMLElement>, "className" | "title"> & {
  title: ReactNode;
  description?: ReactNode;
  eyebrow?: ReactNode;
  meta?: ReactNode;
  actions?: ReactNode;
  back?: ReactNode;
  level?: HeaderLevel;
  titleAs?: PageHeaderTitleElement;
  className?: string;
  "data-testid"?: string;
};

export const PageHeader = forwardRef<HTMLElement, PageHeaderProps>(function PageHeader(
  { title, description, eyebrow, meta, actions, back, level = "page", titleAs, className, ...rest },
  ref,
) {
  const Root = level === "page" ? "header" : "div";
  return (
    <Root ref={ref as never} className={joinClass(pageHeaderRoot, className)} {...rest}>
      <div className={pageHeaderMain}>
        {back == null ? null : <div>{back}</div>}
        <div className={pageHeaderText}>
          {eyebrow == null ? null : <Text as="div" variant="caption" ink="secondary">{eyebrow}</Text>}
          <Text as={titleAs ?? (level === "page" ? "h1" : "h2")} variant={level === "page" ? "title" : "heading"}>{title}</Text>
          {description == null ? null : <Text as="div" ink="secondary">{description}</Text>}
          {meta == null ? null : <Text as="div" variant="caption" ink="secondary" className={pageHeaderMeta}>{meta}</Text>}
        </div>
      </div>
      {actions == null ? null : <div className={pageHeaderActions}>{actions}</div>}
    </Root>
  );
});
