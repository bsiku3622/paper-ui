import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ScrollRegion } from "./ScrollRegion";

afterEach(() => vi.restoreAllMocks());

describe("ScrollRegion", () => {
  it("becomes a focusable named region while its content overflows sideways", () => {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(500);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(100);
    const { getByTestId } = render(<ScrollRegion label="Board (scrolls sideways)" data-testid="box">wide</ScrollRegion>);
    const box = getByTestId("box");
    expect(box.getAttribute("tabindex")).toBe("0");
    expect(box.getAttribute("role")).toBe("region");
    expect(box.getAttribute("aria-label")).toBe("Board (scrolls sideways)");
  });

  it("stays out of the tab order when the content fits", () => {
    const { getByTestId } = render(<ScrollRegion label="Board" data-testid="box">fits</ScrollRegion>);
    const box = getByTestId("box");
    expect(box.hasAttribute("tabindex")).toBe(false);
    expect(box.hasAttribute("role")).toBe(false);
  });
});
