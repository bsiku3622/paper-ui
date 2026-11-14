import { useDrag, useDrop } from "@react-aria/dnd";
import { usePress } from "@react-aria/interactions";
import { useRef, type DragEvent, type HTMLAttributes, type RefObject } from "react";

import type { DragItem, DragTypes, DropOperation, DroppableOptions, TransferDragEvent } from "../../primitives/types";

// The press is React Aria's own, with no click after it: the drag that press starts takes a click on the dragged element for a cancel.
export function useAriaDrag({ disabled, ...options }: {
  disabled: boolean;
  handle: boolean;
  getItems: () => DragItem[];
  getAllowedDropOperations?: () => DropOperation[];
  onDragStart?: (event: TransferDragEvent) => void;
  onDragMove?: (event: TransferDragEvent) => void;
  onDragEnd?: (event: TransferDragEvent) => void;
}): {
  dragProps: HTMLAttributes<HTMLElement>;
  buttonProps: HTMLAttributes<HTMLElement>;
  isDragging: boolean;
} {
  const { handle, ...rest } = options;
  const { dragProps, dragButtonProps, isDragging } = useDrag({ ...rest, isDisabled: disabled, hasDragButton: handle });
  const { onPress, ...description } = dragButtonProps;
  const { pressProps } = usePress({ isDisabled: disabled, onPress });
  return { dragProps, buttonProps: { ...(description as HTMLAttributes<HTMLElement>), ...pressProps }, isDragging };
}

export function useAriaDrop({ disabled, getDropOperation, getDropOperationForPoint, ...options }: DroppableOptions, ref: RefObject<HTMLElement | null>): { dropProps: HTMLAttributes<HTMLElement>; isDropTarget: boolean } {
  const carriesFiles = useRef(false);
  const read = (types: Pick<DragTypes, "has">): DragTypes => ({ has: (type) => types.has(type), hasFiles: carriesFiles.current });
  const { dropProps, isDropTarget } = useDrop({
    ...options,
    ...(getDropOperation ? { getDropOperation: (types, allowed) => getDropOperation(read(types), allowed) } : {}),
    ...(getDropOperationForPoint ? { getDropOperationForPoint: (types, allowed, x, y) => getDropOperationForPoint(read(types), allowed, x, y) } : {}),
    isDisabled: disabled,
    ref,
  });
  // Some engines list a dragged file's type and WebKit lists only "Files"; the capture phase runs before React Aria's handlers ask for the operation.
  const note = (event: DragEvent<HTMLElement>) => { carriesFiles.current = Array.from(event.dataTransfer?.types ?? []).includes("Files"); };
  const forget = () => { carriesFiles.current = false; };
  return { dropProps: { ...dropProps, onDragEnterCapture: note, onDragOverCapture: note, onDragLeaveCapture: forget, onDropCapture: forget }, isDropTarget };
}
