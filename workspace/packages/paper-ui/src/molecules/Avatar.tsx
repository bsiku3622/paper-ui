import { Children, createContext, forwardRef, isValidElement, useContext, useState, type HTMLAttributes, type ReactElement, type ReactNode } from "react";

import { joinClass } from "../internal/joinClass";
import { useMessages } from "../internal/locale";
import { formatMessage } from "../internal/messages";
import { controlClass } from "../primitives/control/Control";
import { controlLineRoom } from "../primitives/control/Control.css";
import { useControlShape } from "../primitives/control/shape";
import { Inline } from "../primitives/layout/Inline";
import { Paint, type PaintFace } from "../primitives/paint/Paint";
import { noticeNeutralPaint } from "../primitives/paint/recipes.css";
import { VARIANT_LINE, type Accent, type ControlFontSize, type ControlShape, type ControlSize } from "../tokens";
import { avatarGroup, avatarImage, avatarRoot } from "./Avatar.css";

export type AvatarProps = Omit<HTMLAttributes<HTMLSpanElement>, "className" | "children"> & {
  name: string;
  src?: string;
  size?: ControlSize;
  shape?: ControlShape;
  accent?: Accent;
  decorative?: boolean;
  className?: string;
  "data-testid"?: string;
};

export type AvatarGroupProps = Omit<HTMLAttributes<HTMLDivElement>, "className"> & {
  max?: number;
  size?: ControlSize;
  shape?: ControlShape;
  label?: string;
  moreLabel?: string;
  className?: string;
  "data-testid"?: string;
  children: ReactNode;
};

const FONT: Record<ControlSize, ControlFontSize> = { xs: "label", sm: "label", md: "caption", lg: "body", xl: "body" };

const GroupFace = createContext<{ size: ControlSize; shape?: ControlShape } | undefined>(undefined);

const first = (word: string) => Array.from(word)[0] ?? "";

export function initialsOf(name: string): string {
  const words = name.split(/\s+/).filter(Boolean);
  if (words.length === 0) return "";
  const letters = words.length === 1 ? first(words[0]!) : first(words[0]!) + first(words[words.length - 1]!);
  return letters.toLocaleUpperCase();
}

type FaceProps = Omit<HTMLAttributes<HTMLSpanElement>, "className"> & { size: ControlSize; shape?: ControlShape; accent?: Accent; className?: string };

const Face = forwardRef<HTMLSpanElement, FaceProps>(function Face({ size, shape: givenShape, accent, className, children, ...rest }, ref) {
  const shape = useControlShape(givenShape, "pill");
  const face: PaintFace = accent === undefined ? { variant: "muted", fill: "sunken" } : { variant: "soft" };
  return (
    <Paint
      as="span"
      ref={ref}
      accent={accent}
      {...face}
      className={joinClass(
        controlClass({ size, anatomy: "icon", shape, fontSize: FONT[size] }),
        controlLineRoom[VARIANT_LINE[face.variant ?? "muted"]],
        accent === undefined && noticeNeutralPaint,
        avatarRoot,
        className,
      )}
      {...rest}
    >
      {children}
    </Paint>
  );
});

const AvatarRoot = forwardRef<HTMLSpanElement, AvatarProps>(function Avatar(
  { name, src, size: givenSize, shape, accent, decorative, className, ...rest },
  ref,
) {
  const inGroup = useContext(GroupFace);
  const size = givenSize ?? inGroup?.size ?? "md";
  const [failed, setFailed] = useState<string>();
  const showImage = src !== undefined && src !== "" && failed !== src;
  const naming = decorative || name.trim() === "" ? { "aria-hidden": true } : { role: "img", "aria-label": name };
  return (
    <Face ref={ref} size={size} shape={shape ?? inGroup?.shape} accent={accent} className={className} {...naming} {...rest}>
      {showImage ? <img className={avatarImage} src={src} alt="" onError={() => setFailed(src)} /> : initialsOf(name)}
    </Face>
  );
});

const AvatarGroup = forwardRef<HTMLDivElement, AvatarGroupProps>(function AvatarGroup(
  { max = 4, size = "md", shape, label, moreLabel, className, children, ...rest },
  ref,
) {
  const messages = useMessages();
  const avatars = Children.toArray(children).filter((child): child is ReactElement => isValidElement(child));
  const shown = Math.max(0, Math.floor(max));
  const hidden = avatars.length - shown;
  const name = formatMessage(moreLabel ?? messages.avatarMore, { count: hidden });
  return (
    <Inline
      ref={ref}
      gap="xs"
      align="center"
      className={joinClass(avatarGroup, className)}
      {...(label === undefined ? null : { role: "group", "aria-label": label })}
      {...rest}
    >
      <GroupFace.Provider value={{ size, shape }}>
        {avatars.slice(0, shown)}
        {hidden > 0 ? <Face size={size} shape={shape} role="img" aria-label={name}>+{hidden}</Face> : null}
      </GroupFace.Provider>
    </Inline>
  );
});

export const Avatar = Object.assign(AvatarRoot, { Group: AvatarGroup });
