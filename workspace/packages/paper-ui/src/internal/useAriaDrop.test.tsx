import { fireEvent, render } from "@testing-library/react";
import { useRef } from "react";
import { describe, expect, it, vi } from "vitest";

import type { DragTypes, DroppableOptions } from "../primitives/types";
import { useAriaDrop } from "./aria/dnd";

function Zone({ options }: { options: Partial<DroppableOptions> }) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { dropProps, isDropTarget } = useAriaDrop({ disabled: false, ...options } as DroppableOptions, ref);
  return <div ref={ref} data-testid="zone" data-target={String(isDropTarget)} {...dropProps} />;
}

const transfer = (types: string[]) => ({ types, dropEffect: "none", effectAllowed: "all", files: [], items: [], getData: () => "" });

describe("useAriaDrop", () => {
  it("tells the drop operation whether a dragged file is carried, also where only Files is listed", () => {
    const seen: boolean[] = [];
    const getDropOperation = vi.fn((types: DragTypes) => { seen.push(types.hasFiles); return "copy" as const; });
    const view = render(<Zone options={{ getDropOperation }} />);
    const zone = view.getByTestId("zone");
    fireEvent.dragEnter(zone, { dataTransfer: transfer(["Files"]) });
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every(Boolean)).toBe(true);
  });

  it("does not report files for a drag of something else, and forgets after the drag leaves", () => {
    const seen: boolean[] = [];
    const getDropOperation = vi.fn((types: DragTypes) => { seen.push(types.hasFiles); return "copy" as const; });
    const view = render(<Zone options={{ getDropOperation }} />);
    const zone = view.getByTestId("zone");
    fireEvent.dragEnter(zone, { dataTransfer: transfer(["Files"]) });
    fireEvent.dragLeave(zone, { dataTransfer: transfer(["Files"]) });
    seen.length = 0;
    fireEvent.dragEnter(zone, { dataTransfer: transfer(["text/plain"]) });
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.some(Boolean)).toBe(false);
  });

  it("keeps the has check of the dragged types", () => {
    const has: boolean[] = [];
    const getDropOperation = vi.fn((types: DragTypes) => { has.push(types.has("text/plain")); return "copy" as const; });
    const view = render(<Zone options={{ getDropOperation }} />);
    fireEvent.dragEnter(view.getByTestId("zone"), { dataTransfer: { ...transfer(["text/plain"]), items: [{ kind: "string", type: "text/plain", getAsFile: () => null }] } });
    expect(has.some(Boolean)).toBe(true);
  });
});
