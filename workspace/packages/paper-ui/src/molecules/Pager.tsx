import { forwardRef, type ElementType, type HTMLAttributes } from "react";

import { Button } from "../atoms/Button";
import { IconButton } from "../atoms/IconButton";
import { useMessages } from "../internal/locale";
import { formatMessage } from "../internal/messages";
import { useControllableState } from "../internal/useControllableState";
import { Icon } from "../primitives/Icon";
import { Inline } from "../primitives/layout/Inline";
import { Text } from "../primitives/Text";
import type { ControlShape, ControlSize } from "../tokens";
import { pagerChevron, pagerGap, pagerList, pagerNumber } from "./Pager.css";
import { pageWindow } from "./PagerWindow";

export type PagerProps = Omit<HTMLAttributes<HTMLElement>, "className" | "children" | "onChange"> & {
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  pages: number;
  siblings?: number;
  boundary?: number;
  size?: ControlSize;
  shape?: ControlShape;
  as?: ElementType;
  linkProps?: (page: number) => Record<string, unknown>;
  label?: string;
  previousLabel?: string;
  nextLabel?: string;
  pageLabel?: (page: number) => string;
  className?: string;
  "data-testid"?: string;
};

const Row = Inline as unknown as ElementType;
const LabelButton = Button as unknown as ElementType;
const PictureButton = IconButton as unknown as ElementType;

export const Pager = forwardRef<HTMLElement, PagerProps>(function Pager(
  { page, defaultPage = 1, onPageChange, pages, siblings = 1, boundary = 1, size = "sm", shape = "rounded", as, linkProps, label, previousLabel, nextLabel, pageLabel, ...rest },
  ref,
) {
  const messages = useMessages();
  const total = Math.max(1, Math.floor(pages));
  const [value, setPage] = useControllableState({ value: page, defaultValue: defaultPage, onChange: onPageChange });
  const current = Math.min(total, Math.max(1, Math.floor(value)));
  const items = pageWindow(current, total, siblings, boundary);
  const link = linkProps !== undefined ? (as ?? "a") : as;
  const nameOf = pageLabel ?? ((n: number) => formatMessage(messages.pagerPage, { page: n }));
  const reach = (n: number) => ({ as: link, onPress: () => setPage(n), ...(linkProps === undefined ? null : linkProps(n)) });

  return (
    <nav ref={ref} aria-label={label ?? messages.pagerLabel} {...rest}>
      <Row as="ol" gap="xs" align="center" className={pagerList}>
        <li>
          <PictureButton variant="ghost" size={size} shape={shape} aria-label={previousLabel ?? messages.pagerPrevious} {...(current > 1 ? reach(current - 1) : { disabled: true })}>
            <Icon className={pagerChevron}><path d="m15 6-6 6 6 6" /></Icon>
          </PictureButton>
        </li>
        {items.map((item, index) =>
          item === "gap" ? (
            <li key={`gap-${index}`} aria-hidden="true" className={pagerGap[size]}>
              <Text as="span" ink="secondary">…</Text>
            </li>
          ) : (
            <li key={item}>
              <LabelButton
                variant={item === current ? "framed" : "ghost"}
                size={size}
                shape={shape}
                aria-label={nameOf(item)}
                aria-current={item === current ? "page" : undefined}
                className={pagerNumber[size]}
                {...reach(item)}
              >
                <Text as="span" ink="inherit" numeric>{item}</Text>
              </LabelButton>
            </li>
          ),
        )}
        <li>
          <PictureButton variant="ghost" size={size} shape={shape} aria-label={nextLabel ?? messages.pagerNext} {...(current < total ? reach(current + 1) : { disabled: true })}>
            <Icon className={pagerChevron}><path d="m9 6 6 6-6 6" /></Icon>
          </PictureButton>
        </li>
      </Row>
    </nav>
  );
});
