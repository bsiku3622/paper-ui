import { forwardRef, useRef, type ChangeEvent, type ElementType, type MouseEvent, type ReactNode } from "react";

import { registerPart, targetProps } from "../../internal/render-target";
import { bareButton } from "../bare-button.css";
import { composeEventHandlers, mergeProps } from "../composition";
import type { PolymorphicComponent, PolymorphicProps } from "../polymorphic";

export type FileTriggerOwnProps = {
  onFiles?: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  capture?: "user" | "environment";
  disabled?: boolean;
  children?: ReactNode;
};
export type FileTriggerProps<As extends ElementType = "button"> = PolymorphicProps<FileTriggerOwnProps, As>;

// The chooser's own click bubbles from the input, and a parent listening for clicks would hear the press twice.
const keepHere = (event: MouseEvent<HTMLInputElement>) => event.stopPropagation();

const FileTriggerImpl = forwardRef<HTMLElement, Omit<FileTriggerProps, "as" | "ref"> & { as?: ElementType }>(function FileTrigger({
  as, onFiles, accept, multiple, capture, disabled = false, onClick, onKeyDown, children, ...rest
}, ref) {
  const Tag = as ?? "button";
  const input = useRef<HTMLInputElement>(null);
  const { type, href } = rest as { type?: string; href?: string };
  const target = targetProps(Tag, { disabled, type, href, activateOnKey: true, kind: "control" });
  const bare = Tag === "button" ? { className: bareButton } : undefined;
  const open = () => input.current?.click();
  // A file input keeps what it holds, so clearing it after each pick lets the same file be chosen again.
  const pick = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (files.length > 0) onFiles?.(files);
  };
  return <>
    <Tag {...mergeProps(bare, target, rest)} ref={ref} onClick={composeEventHandlers(onClick, open)} onKeyDown={composeEventHandlers(onKeyDown, target.onKeyDown)}>
      {children}
    </Tag>
    <input ref={input} type="file" hidden tabIndex={-1} accept={accept} multiple={multiple} capture={capture} disabled={disabled} onChange={pick} onClick={keepHere} />
  </>;
});

export const FileTrigger = registerPart(FileTriggerImpl) as PolymorphicComponent<FileTriggerOwnProps, "button">;
