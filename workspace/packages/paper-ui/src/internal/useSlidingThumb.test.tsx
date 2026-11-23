import { act, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useSlidingThumb } from "./measure";

function Track({ value }: { value: string }) {
  const root = useRef<HTMLDivElement | null>(null);
  const thumb = useRef<HTMLSpanElement | null>(null);
  const settled = useSlidingThumb(root, thumb, "[data-on]", value);
  return (
    <div ref={root} data-testid="root" data-settled={String(settled)}>
      <span ref={thumb} data-testid="thumb" />
      <button data-on>a</button>
    </div>
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("useSlidingThumb", () => {
  it("sizes and places the thumb on the selected item", () => {
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(48);
    vi.spyOn(HTMLElement.prototype, "offsetLeft", "get").mockReturnValue(12);
    const view = render(<Track value="a" />);
    const thumb = view.getByTestId("thumb");
    expect(thumb.style.width).toBe("48px");
    expect(thumb.style.transform).toBe("translateX(12px)");
  });

  it("is not settled on the first paint and settles on the next frame", () => {
    vi.useFakeTimers();
    vi.stubGlobal("requestAnimationFrame", (fn: FrameRequestCallback) => setTimeout(() => fn(0), 16) as unknown as number);
    vi.stubGlobal("cancelAnimationFrame", (id: number) => clearTimeout(id));
    const view = render(<Track value="a" />);
    expect(view.getByTestId("root").dataset.settled).toBe("false");
    act(() => { vi.advanceTimersByTime(20); });
    expect(view.getByTestId("root").dataset.settled).toBe("true");
  });

  it("watches the box and its items for size changes, and lets go on unmount", () => {
    const observe = vi.fn();
    const disconnect = vi.fn();
    vi.stubGlobal("ResizeObserver", class { observe = observe; disconnect = disconnect; });
    const view = render(<Track value="a" />);
    expect(observe).toHaveBeenCalledWith(view.getByTestId("root"));
    expect(observe).toHaveBeenCalledTimes(2);
    view.unmount();
    expect(disconnect).toHaveBeenCalled();
  });

  it("puts the thumb at nothing when no item is selected", () => {
    const view = render(<Track value="a" />);
    view.getByTestId("root").querySelector("button")!.removeAttribute("data-on");
    view.rerender(<Track value="b" />);
    expect(view.getByTestId("thumb").style.width).toBe("0px");
  });
});
