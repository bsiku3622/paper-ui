import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SiteLocaleProvider } from "../../site/locale";
import { Board, Travel } from "./kit";

afterEach(() => vi.restoreAllMocks());

const columns = [{ label: "Token", track: "minmax(0, 1fr)" }];

describe("foundations board", () => {
  it("is a focusable, named scroll region when its grid is wider than the card", () => {
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(576);
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300);
    render(<SiteLocaleProvider initial="en"><Board columns={columns} label={{ ko: "예시", en: "Example" }}>rows</Board></SiteLocaleProvider>);
    const region = screen.getByRole("region", { name: "Example (scrolls sideways)" });
    expect(region.getAttribute("tabindex")).toBe("0");
  });

  it("leaves a board that fits out of the tab order", () => {
    render(<SiteLocaleProvider initial="en"><Board columns={columns} label={{ ko: "예시", en: "Example" }}>rows</Board></SiteLocaleProvider>);
    expect(screen.queryByRole("region")).toBeNull();
  });
});

describe("motion travel track", () => {
  it("is focusable and toggles its moved state on click and on Enter", () => {
    render(<SiteLocaleProvider initial="en"><Travel duration="200ms" easing="ease" /></SiteLocaleProvider>);
    const track = screen.getByRole("button", { name: /200ms/ });
    expect(track.getAttribute("tabindex")).toBe("0");
    expect(track.hasAttribute("data-moved")).toBe(false);
    fireEvent.click(track);
    expect(track.hasAttribute("data-moved")).toBe(true);
    fireEvent.keyDown(track, { key: "Enter" });
    expect(track.hasAttribute("data-moved")).toBe(false);
  });
});
