import { forwardRef, type HTMLAttributes, type ReactNode } from "react";

import { joinClass } from "../internal/joinClass";
import { useMessages } from "../internal/locale";
import { VisuallyHidden } from "../primitives/a11y/VisuallyHidden";
import { Icon } from "../primitives/Icon";
import { Paint, type PaintFace } from "../primitives/paint/Paint";
import { noticeNeutralPaint } from "../primitives/paint/recipes.css";
import { surfaceClass } from "../primitives/paint/Surface";
import { Text } from "../primitives/Text";
import type { NoticeTone, Status } from "../tokens";
import { noticeAction, noticeBody, noticeIcon, noticeRoot } from "./Notice.css";

export type NoticeProps = Omit<HTMLAttributes<HTMLDivElement>, "className" | "title" | "role"> & {
  tone?: NoticeTone;
  title?: ReactNode;
  icon?: ReactNode | false;
  action?: ReactNode;
  live?: "auto" | "off";
  toneLabel?: string;
  children?: ReactNode;
  className?: string;
  "data-testid"?: string;
};

const GLYPHS = {
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  success: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="m8.5 12.5 2.5 2.5 4.5-5" />
    </>
  ),
  warning: (
    <>
      <path d="M12 4 3 20h18z" />
      <path d="M12 10v4M12 17h.01" />
    </>
  ),
  error: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16h.01" />
    </>
  ),
} as const satisfies Record<Status, ReactNode>;

const TONE_MESSAGE = { info: "noticeInfo", success: "noticeSuccess", warning: "noticeWarning", error: "noticeError" } as const;

export const Notice = forwardRef<HTMLDivElement, NoticeProps>(function Notice(
  { tone = "neutral", title, icon, action, live = "auto", toneLabel, children, className, ...rest },
  ref,
) {
  const messages = useMessages();
  const neutral = tone === "neutral";
  const role = live === "off" || neutral ? undefined : tone === "error" ? "alert" : "status";
  const glyph = icon === false ? null : icon !== undefined ? icon : neutral ? null : <Icon size="body">{GLYPHS[tone]}</Icon>;
  const face: PaintFace = neutral ? { variant: "muted", fill: "sunken" } : { variant: "soft" };
  return (
    <Paint
      ref={ref}
      accent={neutral ? undefined : tone}
      {...face}
      padding="md"
      role={role}
      className={joinClass(surfaceClass({ radius: "md" }), neutral && noticeNeutralPaint, noticeRoot, className)}
      {...rest}
    >
      {glyph == null ? null : <span className={noticeIcon} aria-hidden="true">{glyph}</span>}
      <div className={noticeBody}>
        {neutral ? null : <VisuallyHidden>{toneLabel ?? messages[TONE_MESSAGE[tone]]}: </VisuallyHidden>}
        {title == null || title === "" ? null : <Text strong ink="inherit">{title}</Text>}
        {children == null ? null : <Text as="div" ink="inherit">{children}</Text>}
      </div>
      {action == null ? null : <div className={noticeAction}>{action}</div>}
    </Paint>
  );
});
