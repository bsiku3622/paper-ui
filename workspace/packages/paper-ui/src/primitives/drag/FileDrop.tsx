import { forwardRef, type ElementType, type ReactNode } from "react";

import { registerPart } from "../../internal/render-target";
import type { PolymorphicComponent, PolymorphicProps } from "../polymorphic";
import type { DropEvent, DroppableOptions } from "../types";
import { DroppableRegion, type DroppableState } from "./Droppable";

export type FileDropState = DroppableState;
export type FileDropOwnProps = {
  onFiles?: (files: File[]) => void;
  onReject?: (files: File[]) => void;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  onDrop?: never;
  children?: ReactNode | ((state: FileDropState) => ReactNode);
};
export type FileDropProps<As extends ElementType = "div"> = PolymorphicProps<FileDropOwnProps, As>;

const tokensOf = (accept: string | undefined) => (accept ?? "").split(",").map((token) => token.trim().toLowerCase()).filter(Boolean);

const matches = (file: File, tokens: string[]) => {
  if (tokens.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return tokens.some((token) => token.startsWith(".") ? name.endsWith(token) : token.endsWith("/*") ? type.startsWith(token.slice(0, -1)) : type === token);
};

const FileDropImpl = forwardRef<HTMLElement, Omit<FileDropProps, "as" | "ref"> & { as?: ElementType }>(function FileDrop({
  as, onFiles, onReject, accept, multiple = false, disabled = false, children, ...props
}, ref) {
  const tokens = tokensOf(accept);
  const kinds = tokens.filter((token) => !token.startsWith("."));
  // Extensions are not in the types a drag lists, so only an `accept` made of MIME types can refuse a file before the drop.
  const refuses = kinds.length > 0 && kinds.length === tokens.length && !onReject;
  const getDropOperation: NonNullable<DroppableOptions["getDropOperation"]> = (types, allowed) => {
    if (!types.hasFiles || (refuses && !types.has(kinds))) return "cancel";
    return allowed.includes("copy") ? "copy" : (allowed[0] ?? "cancel");
  };
  const onDrop = async ({ items }: DropEvent) => {
    const dropped = await Promise.all(items.flatMap((item) => (item.kind === "file" ? [item.getFile()] : [])));
    const accepted = dropped.filter((file) => matches(file, tokens));
    const rejected = dropped.filter((file) => !accepted.includes(file));
    const taken = multiple ? accepted : accepted.slice(0, 1);
    if (taken.length > 0) onFiles?.(taken);
    if (rejected.length > 0) onReject?.(rejected);
  };
  return <DroppableRegion {...props} as={as} ref={ref} disabled={disabled} getDropOperation={getDropOperation} onDrop={onDrop}>{children}</DroppableRegion>;
});

export const FileDrop = registerPart(FileDropImpl) as PolymorphicComponent<FileDropOwnProps, "div">;
