import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useMediaQuery } from "./useMediaQuery";

function Probe({ query }: { query: string | null }) {
  return <output>{String(useMediaQuery(query))}</output>;
}

const original = window.matchMedia;
afterEach(() => {
  window.matchMedia = original;
});

function fakeMedia(initial: boolean) {
  const listeners = new Set<() => void>();
  const state = { matches: initial };
  const list = {
    get matches() { return state.matches; },
    addEventListener: vi.fn((_: string, fn: () => void) => listeners.add(fn)),
    removeEventListener: vi.fn((_: string, fn: () => void) => listeners.delete(fn)),
  };
  window.matchMedia = vi.fn(() => list) as unknown as typeof window.matchMedia;
  return { list, set: (next: boolean) => { state.matches = next; listeners.forEach((fn) => fn()); } };
}

describe("useMediaQuery", () => {
  it("is false for a null query and never asks the browser", () => {
    const media = fakeMedia(true);
    const view = render(<Probe query={null} />);
    expect(view.container.textContent).toBe("false");
    expect(window.matchMedia).not.toHaveBeenCalled();
    expect(media.list.addEventListener).not.toHaveBeenCalled();
  });

  it("is false where matchMedia does not exist", () => {
    (window as { matchMedia?: unknown }).matchMedia = undefined;
    const view = render(<Probe query="(min-width: 1px)" />);
    expect(view.container.textContent).toBe("false");
  });

  it("reads the match and follows its change event", () => {
    const media = fakeMedia(false);
    const view = render(<Probe query="(min-width: 1px)" />);
    expect(view.container.textContent).toBe("false");
    act(() => media.set(true));
    expect(view.container.textContent).toBe("true");
    act(() => media.set(false));
    expect(view.container.textContent).toBe("false");
  });

  it("stops listening once it is gone", () => {
    const media = fakeMedia(true);
    const view = render(<Probe query="(min-width: 1px)" />);
    expect(view.container.textContent).toBe("true");
    view.unmount();
    expect(media.list.removeEventListener).toHaveBeenCalledWith("change", expect.any(Function));
  });
});
