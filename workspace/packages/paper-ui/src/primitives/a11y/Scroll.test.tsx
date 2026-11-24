import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Scroll } from "./Scroll";
import { scrollBox } from "./Scroll.css";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const measured = () => {
  const observers: Array<() => void> = [];
  vi.stubGlobal("ResizeObserver", class { constructor(callback: () => void) { observers.push(callback); } observe() {} disconnect() {} });
  const size = { scrollWidth: 100, clientWidth: 100, scrollHeight: 100, clientHeight: 100 };
  for (const key of Object.keys(size) as Array<keyof typeof size>) {
    vi.spyOn(HTMLElement.prototype, key, "get").mockImplementation(() => size[key]);
  }
  return { size, measure: () => act(() => observers.forEach((callback) => callback())) };
};

describe("Scroll", () => {
  it("[primitives.scroll.focusable-when-overflowing] is a plain box while it fits and a Tab stop once it overflows, sideways or vertically", () => {
    const { size, measure } = measured();
    const { container } = render(<Scroll label="Log">text</Scroll>);
    const box = container.firstElementChild as HTMLElement;
    expect(box.tagName).toBe("DIV");
    expect(box.classList.contains(scrollBox)).toBe(true);
    expect(box.hasAttribute("tabindex")).toBe(false);
    expect(box.hasAttribute("role")).toBe(false);
    size.scrollWidth = 300;
    measure();
    expect(box.getAttribute("tabindex")).toBe("0");
    size.scrollWidth = 100;
    size.scrollHeight = 300;
    measure();
    expect(box.getAttribute("tabindex")).toBe("0");
    size.scrollHeight = 100;
    measure();
    expect(box.hasAttribute("tabindex")).toBe(false);
  });

  it("[primitives.scroll.named] gives the overflowing box a region role and the label it was given, and none while it fits", () => {
    const { size, measure } = measured();
    const { container } = render(<Scroll label="Build log">text</Scroll>);
    const box = container.firstElementChild as HTMLElement;
    expect(box.hasAttribute("aria-label")).toBe(false);
    size.scrollWidth = 300;
    measure();
    expect(box.getAttribute("role")).toBe("region");
    expect(box.getAttribute("aria-label")).toBe("Build log");
  });

  it("[primitives.scroll.element] is one element: as picks the tag, and ref, className, style, data-testid and native attributes all land on it", () => {
    const ref = createRef<HTMLElement>();
    const onFocus = vi.fn();
    const { container } = render(<Scroll as="section" ref={ref} label="Notes" className="mine" style={{ color: "red" }} data-testid="box" id="notes" onFocus={onFocus}>text</Scroll>);
    const box = container.firstElementChild as HTMLElement;
    expect(container.children).toHaveLength(1);
    expect(box.tagName).toBe("SECTION");
    expect(ref.current).toBe(box);
    expect(box.classList.contains("mine")).toBe(true);
    expect(box.classList.contains(scrollBox)).toBe(true);
    expect(box.style.color).toBe("red");
    expect(box.getAttribute("data-testid")).toBe("box");
    expect(box.id).toBe("notes");
    fireEvent.focus(box);
    expect(onFocus).toHaveBeenCalledTimes(1);
  });

  it("[primitives.scroll.focus-ring] marks the box data-focus-visible for a keyboard focus only", () => {
    const { size, measure } = measured();
    const { container } = render(<Scroll label="Log">text</Scroll>);
    const box = container.firstElementChild as HTMLElement;
    size.scrollWidth = 300;
    measure();
    fireEvent.pointerDown(box, { pointerType: "mouse" });
    act(() => box.focus());
    expect(box.hasAttribute("data-focus-visible")).toBe(false);
    act(() => box.blur());
    fireEvent.keyDown(document.body, { key: "Tab" });
    act(() => box.focus());
    expect(box.hasAttribute("data-focus-visible")).toBe(true);
  });
});
